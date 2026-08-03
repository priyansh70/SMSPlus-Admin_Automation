import { test, expect } from "@playwright/test";
import BlacklistManagementPage from "../pages/BlacklistManagementPage";
import { generateBlacklistData } from "../helpers/utils";

let blacklistPage: BlacklistManagementPage;

test.describe("Admin Panel - Blacklist Management Tests", () => {
  test.beforeEach(async ({ page }) => {
    blacklistPage = new BlacklistManagementPage(page);
    await blacklistPage.goto(process.env.ADMIN_PANEL_URL);
    await blacklistPage.goToBlacklistManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  test("should display Blacklist Management UI components", async ({ page }) => {
    await expect(blacklistPage.addLink).toBeVisible();
    await expect(blacklistPage.searchInput).toBeVisible();
    await expect(page.locator("text=Blacklist").first()).toBeVisible();
    await expect(page).toHaveURL(/blacklist/i);
  });

  test("should Add blacklist entry via Email/Phone Number successfully", async () => {
    const blacklistData = generateBlacklistData();

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });
    await blacklistPage.searchForBlacklist(blacklistData.email);
    await blacklistPage.verifyBlacklistVisible(blacklistData.email);
  });

  test("should Add blacklist entry via Email successfully", async () => {
    const blacklistData = generateBlacklistData();
    blacklistData.phoneNumber = ""; // Clear phone number to test email-only entry

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });
    await blacklistPage.searchForBlacklist(blacklistData.email);
    await blacklistPage.verifyBlacklistVisible(blacklistData.email);
  });

  test("should Add blacklist entry via Phone Number successfully", async () => {
    const blacklistData = generateBlacklistData();
    blacklistData.email = ""; // Clear email to test phone number-only entry

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });
    await blacklistPage.searchForBlacklist(blacklistData.phoneNumber);
    await blacklistPage.verifyBlacklistVisible(blacklistData.phoneNumber);
  });

  test("should update/edit a blacklist entry successfully", async ({ page }) => {
    let blacklistData = generateBlacklistData();

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });

    await blacklistPage.searchForBlacklist(blacklistData.email);
    await blacklistPage.clickEdit();

    blacklistData = generateBlacklistData();
    await blacklistPage.editBlacklistEntry(blacklistData);

    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });
    await blacklistPage.searchForBlacklist(blacklistData.email);
    await expect(page.getByText(blacklistData.email)).toBeVisible();
  });

  test("should show validation feedback for an invalid blacklist email format", async () => {
    await blacklistPage.clickAddLink();
    await blacklistPage.fillForm({
      email: "not-an-email",
      phoneNumber: "",
      reason: "Billing Issue",
    });
    await blacklistPage.clickAddButton();

    await expect(blacklistPage.errorMessage).toBeVisible();
  });

  test("should search for a blacklist entry successfully", async ({ page }) => {
    const blacklistData = generateBlacklistData();

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });

    await blacklistPage.searchForBlacklist(blacklistData.email);
    await expect(page.getByText(blacklistData.email)).toBeVisible();
  });

  test("should delete a blacklist entry successfully", async () => {
    const blacklistData = generateBlacklistData();

    await blacklistPage.addBlacklist(blacklistData);
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });

    await blacklistPage.searchForBlacklist(blacklistData.email);
    await blacklistPage.deleteBlacklistEntry();
    await blacklistPage.successMessage.first().waitFor({ state: "visible", timeout: 15000 });

    await blacklistPage.searchForBlacklist(blacklistData.email);
    await blacklistPage.verifyBlacklistNotVisible(blacklistData.email);
  });

    test("should show validation error when required fields are missing", async ({ page }) => {
        await blacklistPage.clickAddLink();
        await blacklistPage.clickAddButton();

        await expect(page.getByText(/required|please enter|cannot be blank|invalid/i).first()).toBeVisible();
    });
});
