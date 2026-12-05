const SMALL_NUMBERS = {
    cero: 0,
    un: 1,
    uno: 1,
    una: 1,
    dos: 2,
    tres: 3,
    cuatro: 4,
    cinco: 5,
    seis: 6,
    siete: 7,
    ocho: 8,
    nueve: 9,
    diez: 10,
    once: 11,
    doce: 12,
    trece: 13,
    catorce: 14,
    quince: 15,
    dieciseis: 16,
    diecisiete: 17,
    dieciocho: 18,
    diecinueve: 19,
    veinte: 20,
    veintiuno: 21,
    veintiun: 21,
    veintidos: 22,
    veintitres: 23,
    veinticuatro: 24,
    veinticinco: 25,
    veintiseis: 26,
    veintisiete: 27,
    veintiocho: 28,
    veintinueve: 29,
};

const TENS = {
    treinta: 30,
    cuarenta: 40,
    cincuenta: 50,
    sesenta: 60,
    setenta: 70,
    ochenta: 80,
    noventa: 90,
};

const HUNDREDS = {
    cien: 100,
    ciento: 100,
    doscientos: 200,
    trescientos: 300,
    cuatrocientos: 400,
    quinientos: 500,
    seiscientos: 600,
    setecientos: 700,
    ochocientos: 800,
    novecientos: 900,
};

export const normalizeVoiceText = (value) =>
    String(value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

export const parseSpokenNumber = (value) => {
    const normalized = normalizeVoiceText(value);
    const digitMatch = normalized.match(/\d+/);

    if (digitMatch) {
        return Number(digitMatch[0]);
    }

    const tokens = normalized.split(/[^a-z]+/).filter(Boolean);
    let total = 0;
    let group = 0;
    let foundNumber = false;

    tokens.forEach((token) => {
        if (Object.prototype.hasOwnProperty.call(SMALL_NUMBERS, token)) {
            group += SMALL_NUMBERS[token];
            foundNumber = true;
        } else if (Object.prototype.hasOwnProperty.call(TENS, token)) {
            group += TENS[token];
            foundNumber = true;
        } else if (Object.prototype.hasOwnProperty.call(HUNDREDS, token)) {
            group += HUNDREDS[token];
            foundNumber = true;
        } else if (token === "mil") {
            total += (group || 1) * 1000;
            group = 0;
            foundNumber = true;
        }
    });

    return foundNumber ? total + group : null;
};
