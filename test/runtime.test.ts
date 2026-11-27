import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import type { ExtensionFactory, ExtensionUIContext } from "@earendil-works/pi-coding-agent";

import extension from "../src/index.ts";
import { createRuntime, type Runtime } from "./harness/runtime.ts";

/** Methods of the UI context, without the `theme` getter. */
const UI_METHODS = [
	"select", "confirm", "input", "notify", "onTerminalInput", "setStatus", "setWorkingMessage", "setWorkingVisible",
	"setWorkingIndicator", "setHiddenThinkingLabel", "setWidget", "setFooter", "setHeader", "setTitle", "custom",
	"pasteToEditor", "setEditorText", "getEditorText", "editor", "addAutocompleteProvider", "setEditorComponent",
	"getEditorComponent", "getAllThemes", "getTheme", "setTheme", "getToolsExpanded", "setToolsExpanded",
] as const satisfies readonly (keyof ExtensionUIContext)[];

test("a normal turn sends the same provider request with and without the extension", async (t) => {
	const [baseline, withExtension] = await Promise.all([recordRequestBody(t, []), recordRequestBody(t, [extension])]);
	assert.equal(withExtension, baseline);
});

test("in print mode the extension runs a turn and a reload without errors", async (t) => {
	const runtime = await createRuntime(t, { extensions: [extension] });
	await runTurnAndReload(runtime);

	assert.deepEqual(runtime.errors, []);
});

test("in RPC mode the extension only offers its editor, which Pi never builds", async (t) => {
	const calls: string[] = [];
	const runtime = await createRuntime(t, {
		extensions: [extension],
		bindings: { mode: "rpc", uiContext: createRecordingUIContext(calls) },
	});
	await runTurnAndReload(runtime);

	assert.deepEqual(runtime.errors, []);
	// One session start before the reload and one after it
	assert.deepEqual(calls, ["setEditorComponent", "setEditorComponent"]);
});

/**
 * Run one prompt with `extensions` loaded and return the body of its single provider request as JSON. Each
 * runtime has its own temporary cwd, so the cwd is replaced with a fixed placeholder.
 */
async function recordRequestBody(t: TestContext, extensions: ExtensionFactory[]): Promise<string> {
	const runtime = await createRuntime(t, { extensions });
	runtime.provider.enqueue({ text: "ok" });
	await runtime.session.prompt("Say one word: ok");

	assert.deepEqual(runtime.errors, []);
	assert.equal(runtime.provider.requests.length, 1);
	const body = JSON.stringify(runtime.provider.requests[0].body);

	return body.replaceAll(runtime.session.sessionManager.getCwd(), "<cwd>");
}

/**
 * Run one prompt, then reload, which emits `session_shutdown` and `session_start` again.
 */
async function runTurnAndReload(runtime: Runtime): Promise<void> {
	runtime.provider.enqueue({ text: "ok" });
	await runtime.session.prompt("Say one word: ok");
	await runtime.session.reload();
}

/**
 * A UI context like Pi's RPC one, where no method draws anything: each method only appends its name to
 * `calls`, so `setEditorComponent` never calls the factory.
 */
function createRecordingUIContext(calls: string[]): ExtensionUIContext {
	const methods = Object.fromEntries(UI_METHODS.map((name) => [name, () => { calls.push(name); }]));

	// The methods return nothing, which is enough for an extension that must not call them
	return methods as unknown as ExtensionUIContext;
}
