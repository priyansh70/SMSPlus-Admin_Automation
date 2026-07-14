import {
    test,
    expect,
    chromium,
    Browser,
    BrowserContext,
    Page,
} from "@playwright/test";
import CmsPage from "../pages/CmsPage";
import loginAdmin from "../helpers/loginAdmin";
import { generateCmsData } from "../helpers/utils";

let browser: Browser;
let context: BrowserContext;
let page: Page;
let cmsPage: CmsPage;


test.describe("Admin Panel - CMS Tests", () => {
    test.beforeAll(async () => {
        browser = await chromium.launch();
        context = await browser.newContext();
        page = await context.newPage();
        await loginAdmin(page);
        cmsPage = new CmsPage(page);
    });

    test.beforeEach(async () => {
        await cmsPage.goToCmsManagement();
        await page.waitForLoadState("networkidle", { timeout: 30000 });
    });

    test.afterAll(async () => {
        if (browser) {
            await browser.close();
        }
    });

    // Add CMS
    test("should add a cms successfully", async () => {
        const cmsData = generateCmsData();

        await cmsPage.clickAddLink();
        await cmsPage.addCms(cmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await expect(page.getByText(cmsData.title)).toBeVisible();
    });

    // Edit CMS
    test("should edit a CMS successfully", async () => {
        const cmsData = generateCmsData();
        await cmsPage.clickAddLink();
        await cmsPage.addCms(cmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await cmsPage.searchInTable({ title: cmsData.suffix });
        await page.waitForLoadState("networkidle", { timeout: 30000 });
        await cmsPage.clickEditButton();

        const updatedCmsData = {
            title: `${cmsData.title}  Edited`,
            description: `${cmsData.description}  Edited`,
        };

        await cmsPage.editCms(updatedCmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await cmsPage.searchInTable({ title: updatedCmsData.title });
        await page.waitForLoadState("networkidle", { timeout: 30000 });
        await expect(page.getByText(updatedCmsData.title)).toBeVisible();
    });

    // Search CMS - by title
    test("should search for a cms successfully", async () => {
        const cmsData = generateCmsData();
        await cmsPage.clickAddLink();
        await cmsPage.addCms(cmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await cmsPage.searchInTable({ title: cmsData.suffix });
        await expect(page.getByText(cmsData.title)).toBeVisible();
    });

    // Delete CMS
    test("should delete a cms successfully", async () => {
        const cmsData = generateCmsData();
        await cmsPage.clickAddLink();
        await cmsPage.addCms(cmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await cmsPage.searchInTable({ title: cmsData.suffix });
        await cmsPage.deleteCms();
        await cmsPage.successMessage.first().waitFor({ state: "visible" });
    });
});
