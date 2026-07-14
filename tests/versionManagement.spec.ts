import {
  test,
  expect,
  chromium,
  Browser,
  BrowserContext,
  Page,
} from "@playwright/test";
import VersionManagementPage from "../pages/VersionManagementPage";
import loginAdmin from "../helpers/loginAdmin";
import { generateVersionData } from "../helpers/utils";

let browser: Browser;
let context: BrowserContext;
let page: Page;
let versionManagementPage: VersionManagementPage;

const versionData = generateVersionData();

test.describe("Admin Panel - Version Management Tests", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeAll(async () => {
    browser = await chromium.launch();
    context = await browser.newContext();
    page = await context.newPage();
    await loginAdmin(page);
    versionManagementPage = new VersionManagementPage(page);
  });

  test.beforeEach(async () => {
    await versionManagementPage.goToVersionManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  test.afterAll(async () => {
    await browser.close();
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

  test("should show validation feedback when required version fields are empty", async () => {
    await versionManagementPage.clickAddButton();
    await versionManagementPage.saveButton.click();

    await expect(page.getByText(/required|please enter|cannot be blank|invalid/i).first()).toBeVisible();
  });

  // Search Version
  test("should search for a version successfully", async () => {
    await versionManagementPage.searchInTable(versionData.version);

    // Add assertions to verify the search results are correct
    await expect(page.getByText("Showing 1 to 1 of 1 entries")).toBeVisible();
  });

  // Download Version
  test("should download a version successfully", async () => {
    
    await versionManagementPage.searchInTable(versionData.version);

    const downloadPromise = page.waitForEvent("download");
    await versionManagementPage.clickDownloadButton();
    const download = await downloadPromise;

    // Verify that a file started downloading
    expect(download.suggestedFilename()).toBeTruthy();
  });
});
