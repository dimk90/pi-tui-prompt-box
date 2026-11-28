/**
 * Demo provider extension: a fake `rubber-duck` provider with one reasoning
 * model, `quack-mini`, for demo recordings and manual testing. It never calls
 * a real model; replies come from `replies.ts` and stream like real ones.
 * The virtual model `rubber-duck/auto` routes every request to `quack-mini`,
 * to check how a routed model is shown.
 *
 * Usage: pi -e . -e ./demo/demo-provider.ts --model rubber-duck/quack-mini
 */
import { setTimeout as sleep } from "node:timers/promises";

import {
	type AssistantMessage,
	createFauxCore,
	fauxAssistantMessage,
	type FauxContentBlock,
	fauxText,
	fauxThinking,
	type Message,
	type ModelThinkingLevel,
	type SimpleStreamOptions,
	type TranscriptContext,
	type UserMessage,
} from "@earendil-works/pi-ai";
import type { ExtensionAPI, ProviderModelConfig } from "@earendil-works/pi-coding-agent";

import { createReply, createSummaryReply, type DemoReply } from "./replies.ts";

/** Provider id, used in `--model rubber-duck/quack-mini`. */
const DEMO_PROVIDER = "rubber-duck";

/** Provider name, shown in the status line. */
const DEMO_PROVIDER_NAME = "Rubber Duck";

/** Model id, used in `--model rubber-duck/quack-mini`. */
const DEMO_MODEL = "quack-mini";

/** Virtual model id, used in `--model rubber-duck/auto`. */
const ROUTER_MODEL = "auto";

/** Thinking levels offered by the virtual model: all of them, like `quack-mini`. */
const ROUTER_THINKING_LEVELS: readonly ModelThinkingLevel[] = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];

const DEMO_API = "rubber-duck-demo";

// Pi sends this system prompt for compaction and branch summaries, but does not export it
const SUMMARY_PROMPT_START = "You are a context summarization assistant.";

/** Streaming speed: a default reply takes about 1–2 seconds. */
const TOKENS_PER_SECOND = 80;

const MODEL = {
	id: DEMO_MODEL,
	name: "Quack Mini",
	reasoning: true,
	// Pi offers `xhigh` and `max` only when the model maps them
	thinkingLevelMap: { xhigh: "xhigh", max: "max" },
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 128_000,
	maxTokens: 16_384,
} satisfies ProviderModelConfig;

/**
 * Registers the demo provider. Pi's faux provider core streams the replies in
 * chunks and handles aborts; each request queues one reply for itself.
 */
export default function demoProvider(pi: ExtensionAPI): void {
	const core = createFauxCore({ api: DEMO_API, provider: DEMO_PROVIDER, tokensPerSecond: TOKENS_PER_SECOND });
	const respond = createResponder();

	pi.registerProvider(DEMO_PROVIDER, {
		name: DEMO_PROVIDER_NAME,
		baseUrl: "http://localhost:0",
		apiKey: "demo",
		api: DEMO_API,
		models: [MODEL],
		streamSimple: (model, context, options) => {
			core.appendResponses([respond]);
			return core.streamSimple(model, context, options);
		},
	});

	pi.registerVirtualModel({
		provider: DEMO_PROVIDER,
		id: ROUTER_MODEL,
		name: "Auto",
		thinkingLevels: ROUTER_THINKING_LEVELS,
		input: MODEL.input,
		contextWindow: MODEL.contextWindow,
		maxTokens: MODEL.maxTokens,
		route: (request, ctx) => {
			const model = ctx.modelRegistry.find(DEMO_PROVIDER, DEMO_MODEL);
			if (model === undefined)
				throw new Error(`Demo model ${DEMO_PROVIDER}/${DEMO_MODEL} is not registered`);

			return { model, thinkingLevel: request.thinkingLevel };
		},
	});
}

/**
 * Creates the function that builds the assistant message for each request,
 * after the reply's delay. A summary request gets the summary reply, any other
 * request the reply to the last user prompt.
 */
function createResponder(): (context: TranscriptContext, options: SimpleStreamOptions | undefined) => Promise<AssistantMessage> {
	// Pi's retry sends the same user message again, so its timestamp tells a retry from a new prompt
	let failedPromptTimestamp: number | undefined;
	let failedAttempts = 0;

	return async (context, options) => {
		const prompt = context.messages.findLast((message): message is UserMessage => message.role === "user");
		const reply = isSummaryRequest(context)
			? createSummaryReply()
			: createReply(readText(prompt?.content ?? ""), options?.reasoning);
		if (reply.delayMs > 0)
			await waitUnlessAborted(reply.delayMs, options?.signal);

		const isRetry = prompt !== undefined && prompt.timestamp === failedPromptTimestamp;
		if (!isRetry)
			failedAttempts = 0;

		const retryableError = reply.retryableError;
		const shouldFail = retryableError !== undefined && failedAttempts < retryableError.attempts;
		if (shouldFail) {
			failedPromptTimestamp = prompt?.timestamp;
			failedAttempts++;
		}

		return createAssistantMessage(reply, shouldFail ? retryableError.message : undefined);
	};
}

/** Checks if the request carries Pi's summarization system prompt. */
function isSummaryRequest(context: TranscriptContext): boolean {
	return context.messages.some(
		(message) => message.role === "system" && readText(message.content).startsWith(SUMMARY_PROMPT_START),
	);
}

/** Builds the assistant message for `reply`, failing with `error` instead of the answer when it is set. */
function createAssistantMessage(reply: DemoReply, error: string | undefined): AssistantMessage {
	const content: FauxContentBlock[] = [];
	if (reply.thinking !== undefined)
		content.push(fauxThinking(reply.thinking));

	const errorMessage = reply.error ?? error;
	if (errorMessage !== undefined)
		return fauxAssistantMessage(content, { stopReason: "error", errorMessage });

	content.push(fauxText(reply.text));
	return fauxAssistantMessage(content);
}

/** Text of a message's content, without images. */
function readText(content: Message["content"]): string {
	if (typeof content === "string")
		return content;

	return content.map((block) => (block.type === "text" ? block.text : "")).join("\n");
}

/** Waits `delayMs`, or less when `signal` aborts; the faux core then reports the abort. */
async function waitUnlessAborted(delayMs: number, signal: AbortSignal | undefined): Promise<void> {
	try {
		await sleep(delayMs, undefined, { signal });
	} catch {
		// An abort rejects the wait; the stream checks the signal right after
	}
}
