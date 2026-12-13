/**
 * Mock API service layer for RuralBiz AI.
 * Simulates asynchronous backend network calls with small realistic delays.
 * When a Node/Express + MongoDB backend is ready, replace only this file's internal fetch calls.
 */

import districtsData from "../data/districts.json";
import schemesData from "../data/schemes.json";
import sectorsData from "../data/sectors.json";
import infrastructureData from "../data/infrastructure.json";

// Simulate network latency (50 - 150ms)
const delay = (ms = 80) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch all 38 districts of Tamil Nadu with their taluks and coordinates
 */
export const getDistricts = async () => {
  await delay();
  return districtsData;
};

/**
 * Fetch a single district by ID
 */
export const getDistrictById = async (id) => {
  await delay();
  const district = districtsData.find(
    (d) => d.id.toLowerCase() === (id || "").toLowerCase()
  );
  return district || null;
};

/**
 * Fetch all Government Schemes (TN State + Central MSME)
 */
export const getGovernmentSchemes = async () => {
  await delay();
  return schemesData;
};

/**
 * Fetch Government Scheme by ID or Abbreviation
 */
export const getSchemeById = async (id) => {
  await delay();
  const scheme = schemesData.find(
    (s) =>
      s.id.toLowerCase() === (id || "").toLowerCase() ||
      s.abbreviation.toLowerCase() === (id || "").toLowerCase()
  );
  return scheme || null;
};

/**
 * Fetch Business Catalog and Sectors
 */
export const getBusinessCatalog = async () => {
  await delay();
  return sectorsData;
};

/**
 * Fetch infrastructure categories
 */
export const getInfrastructureCategories = async () => {
  await delay();
  return infrastructureData;
};

/**
 * Saved Reports API (Backed by localStorage for now)
 */
const REPORTS_STORAGE_KEY = "ruralbiz_saved_reports";

export const getSavedReports = async (userEmail = null) => {
  await delay();
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : [];
    if (userEmail) {
      return all.filter((r) => !r.userEmail || r.userEmail === userEmail);
    }
    return all;
  } catch (err) {
    console.error("Failed to read reports:", err);
    return [];
  }
};

export const saveReport = async (reportData) => {
  await delay();
  try {
    const existing = await getSavedReports();
    const newReport = {
      ...reportData,
      id: reportData.id || `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: reportData.createdAt || new Date().toISOString(),
    };
    const updated = [newReport, ...existing];
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
    return newReport;
  } catch (err) {
    console.error("Failed to save report:", err);
    throw err;
  }
};

export const deleteReport = async (reportId) => {
  await delay();
  try {
    const existing = await getSavedReports();
    const updated = existing.filter((r) => r.id !== reportId);
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.error("Failed to delete report:", err);
    return false;
  }
};
