import { normalizeVoiceText, parseSpokenNumber } from "./spanishNumbers";

describe("parseSpokenNumber", () => {
    test.each([
        ["70", 70],
        ["cantidad setenta", 70],
        ["ciento veinte unidades", 120],
        ["doscientos treinta y cinco", 235],
        ["mil doscientos", 1200],
    ])("convierte %s en %i", (transcript, expected) => {
        expect(parseSpokenNumber(transcript)).toBe(expected);
    });

    test("retorna null cuando no escucha una cantidad", () => {
        expect(parseSpokenNumber("confirmar producto")).toBeNull();
    });
});

describe("normalizeVoiceText", () => {
    test("elimina mayusculas y tildes de los comandos", () => {
        expect(normalizeVoiceText("MENÚ")).toBe("menu");
    });
});
