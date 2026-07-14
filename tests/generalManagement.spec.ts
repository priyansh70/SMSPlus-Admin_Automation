import {
  test,
  expect,
  chromium,
  Browser,
  BrowserContext,
  Page,
} from "@playwright/test";
import GeneralManagementPage from "../pages/GeneralManagementPage";
import loginAdmin from "../helpers/loginAdmin";

let browser: Browser;
let context: BrowserContext;
let page: Page;
let generalManagementPage: GeneralManagementPage;

const generalSettingData = {
  key: "asite_name",
  value: "My Test Site",
};

test.describe("Admin Panel - General Management Tests", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeAll(async () => {
    browser = await chromium.launch();
    context = await browser.newContext();
    page = await context.newPage();
    await loginAdmin(page);
    generalManagementPage = new GeneralManagementPage(page);
  });

  test.beforeEach(async () => {
    await generalManagementPage.goToGeneralManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  test.afterAll(async () => {
    await browser.close();
  });

  test("Add General Setting", async () => {
    await generalManagementPage.clickAddLink();
    await generalManagementPage.addGeneralSetting(generalSettingData);
  });

  test("Delete General setting", async () => {

    // Delete the setting by its key name
    const deleted = await generalManagementPage.deleteSettingByKeyName(
      generalSettingData.key,
    );

    expect(deleted).toBe(true);

    // Verify the setting is deleted
    const settingExists = await generalManagementPage.settingExists(
      generalSettingData.key,
    );
    expect(settingExists).toBe(false);
  });
});
