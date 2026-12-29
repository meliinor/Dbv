const test = require("node:test");
const assert = require("node:assert/strict");
const { AGENTS, DIRECTOR, resolveAgentConfig, publicAgentProfile } = require("./agent-config");

test("registry contains ten specialists and one distinct director", () => {
  assert.equal(AGENTS.length, 10);
  assert.equal(new Set(AGENTS.map(a => a.id)).size, 10);
  assert.equal(AGENTS.some(a => a.id === DIRECTOR.id), false);
});

test("every specialist and director has a unique voice profile id", () => {
  const ids = [...AGENTS.map(a => a.voiceId), DIRECTOR.voiceId];
  assert.equal(ids.length, 11);
  assert.equal(new Set(ids).size, 11);
});

test("agent provider and model settings resolve independently", () => {
  const programmer = resolveAgentConfig(AGENTS[0], {
    AGENT_PROGRAMMER_PROVIDER: "openai",
    AGENT_PROGRAMMER_MODEL: "gpt-example",
    OPENAI_API_KEY: "never-return-this"
  });
  const designer = resolveAgentConfig(AGENTS[1], {
    AGENT_DESIGNER_PROVIDER: "anthropic",
    AGENT_DESIGNER_MODEL: "claude-example"
  });
  assert.equal(programmer.provider, "openai");
  assert.equal(programmer.model, "gpt-example");
  assert.equal(designer.provider, "anthropic");
  assert.equal(designer.model, "claude-example");
});

test("public profile never exposes secret references or secret values", () => {
  const config = resolveAgentConfig(AGENTS[0], {
    AGENT_PROGRAMMER_PROVIDER: "openai",
    AGENT_PROGRAMMER_MODEL: "gpt-example",
    OPENAI_API_KEY: "private-key-value"
  });
  const profile = publicAgentProfile(AGENTS[0], config, {});
  const serialized = JSON.stringify(profile);
  assert.equal(serialized.includes("private-key-value"), false);
  assert.equal(serialized.includes("secretRef"), false);
  assert.equal(profile.voice.profileId, AGENTS[0].voiceId);
  assert.equal(profile.voice.configured, false);
});
