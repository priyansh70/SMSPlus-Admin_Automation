import { expect } from "@playwright/test";
import BasePage from "./BasePage.js";

export default class BlacklistManagementPage extends BasePage {
  constructor(page) {
    super(page);

    // Navigation
    this.blacklistManagementLink = page.getByRole("link", {
      name: /blacklist management|blacklist/i,
    }).first();

    // Add blacklist entry
    this.addLink = page.getByRole("link", { name: /add/i }).first();
    this.backLink = page.getByRole("link", { name: /back/i });

    // Form fields
    this.emailInput = page.getByPlaceholder(/email/i);
    this.phoneNumberInput = page.getByPlaceholder(/enter phone number/i);
    this.reasonSelect = page.locator('#Reason').first();
    this.countryCodeSelector = page.locator('button:has-text("+1"), .country-code-selector').first();

    // Buttons
    this.addButton = page.getByRole("button", { name: /add|update|save/i });
    this.cancelButton = page.getByRole("button", { name: /cancel/i });
    this.confirmDeleteButton = page.getByRole("button", {
      name: /confirm delete|delete|'Yes, Delete It'/i,
    });
    this.OkButtonOnDeletePopup = page.getByRole('button', { name: 'OK', exact: true });

    // Search and table
    this.searchInput = page.getByPlaceholder(/search|blacklist|value|email|number/i).first();
    this.searchButton = page.getByRole("button", { name: /search|filter/i }).first();
    this.tableBody = page.locator("table tbody");
    this.successMessage = page.getByText(/successfully|created|updated|deleted/i);
    this.errorMessage = page.getByText(/required|invalid|please enter|cannot be blank/i).first();

    // Table actions
    this.editButton = page.locator('a[title="Edit"]').first();
    this.deleteButton = page.locator('a[title="Delete"]').first();
    
  }

  async goToBlacklistManagement() {
    await this.blacklistManagementLink.waitFor({ state: "visible" });
    await this.blacklistManagementLink.click();
  }

  async clickAddLink() {
    await this.addLink.waitFor({ state: "visible" });
    await this.addLink.click();
  }

  async clickBack() {
    await this.backLink.waitFor({ state: "visible" });
    await this.backLink.click();
  }

  async clickAddButton() {
    await this.addButton.waitFor({ state: "visible" });
    await this.addButton.click();
  }

  async clickSearch() {
    await this.searchButton.waitFor({ state: "visible" });
    await this.searchButton.click();
  }

  async clickView() {
    await this.viewButton.waitFor({ state: "visible" });
    await this.viewButton.click();
  }

  async clickEdit() {
    await this.editButton.waitFor({ state: "visible" });
    await this.editButton.click();
  }

  async clickDelete() {
    await this.deleteButton.waitFor({ state: "visible" });
    await this.deleteButton.click();
  }

  async fillForm(blacklistData, type = "add") {
    const { email, phoneNumber, reason } = blacklistData;

    if (type === "edit") {
      // For edit, we need to clear the fields before filling them
      await this.emailInput.clear();
      await this.phoneNumberInput.clear();
    }

    if (email) {
      await this.emailInput.waitFor({ state: "visible" });
      await this.emailInput.fill(email);
    }

    if (phoneNumber) {
      await this.phoneNumberInput.waitFor({ state: "visible" });
      await this.phoneNumberInput.fill(phoneNumber);
    }

    if (reason) {
      await this.reasonSelect.waitFor({ state: "visible" });
      await this.reasonSelect.selectOption(reason);
    }
  }

  async addBlacklist(blacklistData) {
    await this.clickAddLink();
    await this.fillForm(blacklistData);
    await this.clickAddButton();
  }

  async editBlacklistEntry(blacklistData) {
    await this.fillForm(blacklistData, "edit");
    await this.clickAddButton();
  }

  async deleteBlacklistEntry() {
    await this.clickDelete();
    await this.confirmDeleteButton.waitFor({ state: "visible" });
    await this.confirmDeleteButton.click();
    await this.OkButtonOnDeletePopup.waitFor({ state: "visible" });
    await this.OkButtonOnDeletePopup.click();
  }

  async searchForBlacklist(searchData) {

    let searchValue = "";

    if (searchData.email) {
      searchValue = searchData.email;
    } else if (searchData.phoneNumber) {
      searchValue = searchData.phoneNumber;
    }

    if (searchValue) {
      await this.searchInput.waitFor({ state: "visible" });
      await this.searchInput.fill(searchValue);
      await this.clickSearch();
      await this.page.waitForLoadState("networkidle", { timeout: 30000 });

      const rowLocator = this.tableBody.locator('tr').filter({ hasText: searchValue });
      await rowLocator.first().waitFor({ state: 'visible', timeout: 15000 });

      await this.searchInput.clear();
    }
  }

  async verifyBlacklistVisible(searchData) {
    if (searchData.email) {
      const row = this.tableBody.locator('tr').filter({ hasText: searchData.email });
      await row.first().waitFor({ state: 'visible', timeout: 10000 });
    }

    if (searchData.phoneNumber) {
      const row = this.tableBody.locator('tr').filter({ hasText: searchData.phoneNumber });
      await row.first().waitFor({ state: 'visible', timeout: 10000 });
    }
  }

  async verifyBlacklistNotVisible(searchData) {
    if (searchData.email) {
      const row = this.tableBody.locator('tr').filter({ hasText: searchData.email });
      await expect(row.first()).not.toBeVisible({ timeout: 10000 });
    }

    if (searchData.phoneNumber) {
      const row = this.tableBody.locator('tr').filter({ hasText: searchData.phoneNumber });
      await expect(row.first()).not.toBeVisible({ timeout: 10000 });
    }
  }
}