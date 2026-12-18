import { describe, expect, it } from "bun:test";
import {
  configToForm,
  formToConfigPatch,
  parsePrizeTable,
  prizeTableTotal,
  type FcMobileConfigForm,
} from "./fcMobileConfigForm";

const validForm: FcMobileConfigForm = {
  dayPassCoins: "100",
  dailyPrizeCoins: "5000, 3000, 2000, 1000, 1000, 500, 500, 500, 500, 500",
  monthlyPrizeCoins: "100000, 50000, 25000",
  monthlyMinPassDays: "20",
  closeGraceHours: "24",
};

const validConfig = {
  dayPassCoins: 100,
  dailyPrizeCoins: [5000, 3000, 2000, 1000, 1000, 500, 500, 500, 500, 500],
  monthlyPrizeCoins: [100_000, 50_000, 25_000],
  monthlyMinPassDays: 20,
  closeGraceHours: 24,
};

describe("configToForm", () => {
  it("shows prize tables as comma-separated coins", () => {
    expect(configToForm(validConfig)).toEqual(validForm);
  });
});

describe("formToConfigPatch", () => {
  it("converts the form to the API shape and round-trips", () => {
    expect(formToConfigPatch(validForm)).toEqual(validConfig);
    expect(formToConfigPatch(configToForm(validConfig))).toEqual(validConfig);
  });

  it("accepts a single daily winner, a 1-day month requirement, and zero grace hours", () => {
    const patch = formToConfigPatch({ ...validForm, dailyPrizeCoins: "10000", monthlyMinPassDays: "1", closeGraceHours: "0" });
    expect(patch.dailyPrizeCoins).toEqual([10_000]);
    expect(patch.monthlyMinPassDays).toBe(1);
    expect(patch.closeGraceHours).toBe(0);
  });

  it("rejects non-integer, zero, or blank prices", () => {
    expect(() => formToConfigPatch({ ...validForm, dayPassCoins: "1.5" })).toThrow("Day pass price");
    expect(() => formToConfigPatch({ ...validForm, dayPassCoins: "0" })).toThrow("Day pass price");
    expect(() => formToConfigPatch({ ...validForm, dayPassCoins: "" })).toThrow("Day pass price");
  });

  it("rejects monthly pass days outside 1–31 and grace hours above one week", () => {
    expect(() => formToConfigPatch({ ...validForm, monthlyMinPassDays: "0" })).toThrow("Monthly pass days");
    expect(() => formToConfigPatch({ ...validForm, monthlyMinPassDays: "32" })).toThrow("Monthly pass days");
    expect(() => formToConfigPatch({ ...validForm, closeGraceHours: "169" })).toThrow("Close grace hours");
  });
});

describe("parsePrizeTable", () => {
  it("parses up to 50 places and totals them", () => {
    const coins = parsePrizeTable(validForm.dailyPrizeCoins, "Daily prizes");
    expect(coins).toHaveLength(10);
    expect(prizeTableTotal(coins)).toBe(14_500);
    expect(parsePrizeTable(Array(50).fill("10").join(","), "Daily prizes")).toHaveLength(50);
  });

  it("rejects an empty table and more than 50 places", () => {
    expect(() => parsePrizeTable(" , ", "Daily prizes")).toThrow("between 1 and 50");
    expect(() => parsePrizeTable(Array(51).fill("10").join(","), "Daily prizes")).toThrow("between 1 and 50");
  });

  it("rejects negative, fractional, or rising amounts with the place number", () => {
    expect(() => parsePrizeTable("100, -1", "Daily prizes")).toThrow("Daily prizes: place 2");
    expect(() => parsePrizeTable("100, 2.5", "Daily prizes")).toThrow("Daily prizes: place 2");
    expect(() => parsePrizeTable("100, 100, 200", "Monthly prizes")).toThrow(
      "Monthly prizes: place 3 cannot pay more than place 2",
    );
  });
});
