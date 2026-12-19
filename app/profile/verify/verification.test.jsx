import { expect, it } from "bun:test";
import { activeVersion, verificationError } from "./verification";

it("keeps an active selection, defaults to the first version and clears stale selections", () => {
    const versions = [{ code: "FC26" }, { code: "FC25" }];
    expect(activeVersion(versions, "FC25")).toBe("FC25");
    expect(activeVersion(versions, "")).toBe("FC26");
    expect(activeVersion(versions, "FC24")).toBe("FC26");
    expect(activeVersion([], "FC26")).toBe("");
});

it("prefers the review API message and handles unknown failures", () => {
    expect(verificationError({ data: { message: "Already submitted" }, message: "Error" })).toBe("Already submitted");
    expect(verificationError(new Error("Offline"))).toBe("Offline");
    expect(verificationError(null)).toBe("Failed to submit");
});
