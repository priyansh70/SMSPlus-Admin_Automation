import { test, expect } from "@playwright/test";
import CountryPage from "../pages/CountryPage";

let countryPage: CountryPage;

const countryData = {
  countryName: "Automated Country",
  countryCode: "AC",
  countryPhoneCode: "14",
  countryStatus: "InActive",
};

const updatedCountryData = {
  countryName: "Updated Automated Country",
  countryCode: "AC",
  countryPhoneCode: "14",
  countryStatus: "InActive",
};

test.describe("Admin Panel - Country Tests", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ page }) => {
    countryPage = new CountryPage(page);
    await countryPage.goto(process.env.ADMIN_PANEL_URL);
    await countryPage.goToCountryManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  //   Add Country Test
  test("Add Country", async () => {
    await countryPage.clickAddLink();
    await countryPage.fillForm(countryData);
    await countryPage.clickAddButton();
    await countryPage.searchInTable(countryData.countryName);
  });

  //   Edit Country Test
  test("Edit Country", async () => {
    await countryPage.searchInTable(countryData.countryName);
    await countryPage.clickEditButton();
    await countryPage.editCountry(updatedCountryData);
    await countryPage.searchInTable(updatedCountryData.countryName);
  });

  //   Search Country Test
  test("Search Country", async () => {
    await countryPage.searchInTable(updatedCountryData.countryName);
  });
});
