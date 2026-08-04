import { test, expect } from "@playwright/test";
import VersionManagementPage from "../pages/VersionManagementPage";
import { generateVersionData } from "../helpers/utils";

let versionManagementPage: VersionManagementPage;

const versionData = generateVersionData();

test.describe("Admin Panel - Version Management Tests", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ page }) => {
    versionManagementPage = new VersionManagementPage(page);
    await versionManagementPage.goto(process.env.ADMIN_PANEL_URL);
    await versionManagementPage.goToVersionManagement();
  });

  // Validation
  test("should show validation feedback when required version fields are empty", async ({ page }) => {
    await versionManagementPage.clickAddButton();
    await versionManagementPage.saveButton.click();

    await expect(page.getByText(/is required/i).first()).toBeVisible();
  });

  // Add Version
  test("should add a version successfully", async () => {
    test.setTimeout(120000); // 2 minutes
    await versionManagementPage.clickAddButton();
    await versionManagementPage.addVersion(versionData);
    await versionManagementPage.successMessage
      .first()
      .waitFor({ state: "visible" });
  });

  // Search Version
  test("should search for a version successfully", async ({ page }) => {
    await versionManagementPage.searchInTable(versionData.version);

    // Add assertions to verify the search results are correct
    await expect(page.getByText("Showing 1 to 1 of 1 entries")).toBeVisible();
  });

  // Download Version
  test("should download a version successfully", async ({ page }) => {

    await versionManagementPage.searchInTable(versionData.version);

    const downloadPromise = page.waitForEvent("download");
    await versionManagementPage.clickDownloadButton();
    const download = await downloadPromise;

    // Verify that a file started downloading
    expect(download.suggestedFilename()).toBeTruthy();
  });
});
