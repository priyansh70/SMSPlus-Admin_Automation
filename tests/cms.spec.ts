import { test, expect } from "@playwright/test";
import CmsPage from "../pages/CmsPage";
import { generateCmsData } from "../helpers/utils";

let cmsPage: CmsPage;

test.describe("Admin Panel - CMS Tests", () => {
    test.beforeEach(async ({ page }) => {
        cmsPage = new CmsPage(page);
        await cmsPage.goto(process.env.ADMIN_PANEL_URL);
        await cmsPage.goToCmsManagement();
        await page.waitForLoadState("networkidle", { timeout: 30000 });
    });

    // Add CMS
    test("should add a cms successfully", async ({ page }) => {
        const cmsData = generateCmsData();

        await cmsPage.clickAddLink();
        await cmsPage.addCms(cmsData);
        await cmsPage.successMessage.first().waitFor({ state: "visible" });

        await expect(page.getByText(cmsData.title)).toBeVisible();
    });

    // Edit CMS
    test("should edit a CMS successfully", async ({ page }) => {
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
    test("should search for a cms successfully", async ({ page }) => {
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
