import pkg from "google-libphonenumber";
import { faker } from "@faker-js/faker";

const { PhoneNumberUtil } = pkg;

const existingCountryCodes = [
  "AU", "BR", "CA", "CN", "DK", "EG", "FI", "FR",
  "DE", "IN", "IL", "IT", "JP", "MX", "NL", "RU",
  "SA", "ZA", "KR", "ES", "CH", "TR", "GB", "US"
];

function generateCodesOfCountry() {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let countryCode, phoneCode;

  do {
    const firstCharacter =
      characters[Math.floor(Math.random() * characters.length)];

    const secondCharacter =
      characters[Math.floor(Math.random() * characters.length)];

    countryCode = firstCharacter + secondCharacter;
  } while (existingCountryCodes.includes(countryCode));

  phoneCode = "+" + Math.floor(100 + Math.random() * 900).toString();

  return [countryCode, phoneCode];
}

export function generateUSNumber() {
  const phoneUtil = PhoneNumberUtil.getInstance();
  function randomDigit(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  while (true) {
    // Area Code: first digit 2–9
    const areaCode =
      randomDigit(2, 9).toString() + randomDigit(0, 9) + randomDigit(0, 9);

    // Avoid N11 (211, 311, etc.)
    if (areaCode[1] === "1" && areaCode[2] === "1") continue;

    // Central Office Code: first digit 2–9
    const centralOffice =
      randomDigit(2, 9).toString() + randomDigit(0, 9) + randomDigit(0, 9);

    // Avoid N11 + generic 555
    if (
      (centralOffice[1] === "1" && centralOffice[2] === "1") ||
      centralOffice === "555"
    )
      continue;

    const lineNumber = randomDigit(0, 9999).toString().padStart(4, "0");

    const nationalNumber = `${areaCode}${centralOffice}${lineNumber}`;

    try {
      const parsed = phoneUtil.parse(nationalNumber, "US");

      if (
        phoneUtil.isValidNumber(parsed) &&
        phoneUtil.getRegionCodeForNumber(parsed) === "US"
      ) {
        return nationalNumber; // 🔥 Only 10 digits returned
      }
    } catch (e) {
      // retry
    }
  }
}

export async function generateUserDetails() {
  // const firstName = faker.person.firstName();

  const firstName = "Automation";
  const lastName = faker.person.lastName();
  const email = `${firstName}.${lastName}${Math.floor(
    Math.random() * 10000,
  )}@yopmail.com`.toLowerCase();
  return { firstName, lastName, email };
}

export function generateAdminDetails() {
  const password = "Error@123";

  const adminDetails = {
    // firstName: faker.person.firstName().replace(/[^a-zA-Z]/g, " "),
    firstName: "Automation",
    lastName: faker.person.lastName().replace(/[^a-zA-Z]/g, " "),
    email: faker.internet.email({ domain: "yopmail.com" }).toLowerCase(),
    password,
    confirmPassword: password,
  };

  return adminDetails;
}

export function generateRandomCountryData() {
  const [countryCode, phoneCode] = generateCodesOfCountry();
  const countryData = {
    countryName: faker.lorem.words(2),
    countryCode: countryCode,
    countryPhoneCode: phoneCode,
    countryStatus: "InActive"
  };
  return countryData;
}

export function generateRandomDeviceData() {
  const suffix = `${Math.random().toString(36).replace(/[^a-z]/g, "").substring(0, 8)}`;
  const deviceData = {
    deviceName: faker.helpers.arrayElement(['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Sony']) + " " + suffix,
    osVersion: faker.helpers.fake(
      '{{number.int({"min": 1, "max": 9})}}.{{number.int(15)}}.{{number.int(15)}}'
    ),
    osCheckInstructions: "Automation Test Instructions " + suffix,
  };
  return deviceData;
}

const validBlacklistReasons = [
  "Billing Issue",
  "Compliance Violation",
  "Fraudulent Registration",
  "Terms of Service Violation",
  "Auto-captured from attempt (Matched Email or Phonenumber)",
];

export function generateBlacklistData(email, phoneNumber) {
  return {
    email: email || faker.internet.email(),
    phoneNumber: phoneNumber || generateUSNumber(),
    reason: faker.helpers.arrayElement(validBlacklistReasons),
  };
}

const cmsKeys = [
  "Home",
  "About",
  "Contact",
  "Blog",
  "Services",
  "FAQ",
  "Testimonials",
  "Portfolio",
  "Careers",
  "Events",
  "Support",
  "Resources",
  "Gallery",
  "Products",
  "Pricing",
  "Team",
];

export function generateCmsData() {
  const suffix = `${Math.random().toString(36).replace(/[^a-z]/g, "").substring(0, 8)}`;
  return {
    keys: cmsKeys,
    title: `${faker.lorem.words(3)} ${suffix}`,
    description: `${faker.lorem.sentence()} ${suffix}`,
    status: "Draft",
    suffix: suffix,
  };
}

export function generateVersionData() {
  const suffix = `${Math.random().toString(36).replace(/[^a-z]/g, "").substring(0, 8)}`;
  return {
    version: `3.0.${Math.floor(Math.random() * 90) + 10}`,
    // versionType: faker.helpers.arrayElement(["With Registration", "Without Registration"]),
    versionType: "Without Registration",
    apkFilePath: "test-app.apk",
    notes: "Automation Test Version " + suffix,
  };
}