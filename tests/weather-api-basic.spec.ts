import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Weather API Basic Tests', () => {
  const API_KEY = process.env.WEATHER_API_KEY || '8c67bcf848ae43d0a8712113250111';
  const BASE_URL = 'https://api.weatherapi.com/v1';
  const RESULTS_FILE = path.join(__dirname, 'results', 'temperature.txt');

  test('Get current weather for Sydney with valid authentication', async ({ request }) => {
    // 1. Send request with valid API key and parameters
    const response = await request.get(`${BASE_URL}/current.json`, {
      params: {
        key: API_KEY,
        q: 'Sydney',
        aqi: 'no'
      }
    });

    // Verify response status and structure
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const responseData = await response.json();
    expect(responseData).toHaveProperty('current');
    expect(responseData.current).toHaveProperty('temp_c');
    expect(typeof responseData.current.temp_c).toBe('number');

    // 2. Extract temperature data
    const temperature = responseData.current.temp_c;
    
    // Verify temperature is in reasonable range for Sydney
    expect(temperature).toBeGreaterThanOrEqual(-5);
    expect(temperature).toBeLessThanOrEqual(45);

    // 3. Store temperature in results file
    const resultDir = path.dirname(RESULTS_FILE);
    if (!fs.existsSync(resultDir)) {
      fs.mkdirSync(resultDir, { recursive: true });
    }

    const timestamp = new Date().toISOString();
    const dataToWrite = `${timestamp}: ${temperature}°C\n`;
    
    fs.writeFileSync(RESULTS_FILE, dataToWrite);

    // Verify file contents
    const fileContent = fs.readFileSync(RESULTS_FILE, 'utf8');
    expect(fileContent).toContain(`${temperature}°C`);
    expect(fileContent.trim()).toBe(dataToWrite.trim());
  });

  test('Validate API response structure', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/current.json`, {
      params: {
        key: API_KEY,
        q: 'Sydney',
        aqi: 'no'
      }
    });

    const responseData = await response.json();
    
    // Verify all required fields are present
    expect(responseData).toHaveProperty('location');
    expect(responseData.location).toHaveProperty('name', 'Sydney');
    expect(responseData.location).toHaveProperty('country');
    expect(responseData.location).toHaveProperty('lat');
    expect(responseData.location).toHaveProperty('lon');
    
    expect(responseData).toHaveProperty('current');
    expect(responseData.current).toHaveProperty('temp_c');
    expect(responseData.current).toHaveProperty('condition');
    expect(responseData.current.condition).toHaveProperty('text');
    expect(responseData.current.condition).toHaveProperty('icon');
  });

  test('Verify temperature data format and range', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/current.json`, {
      params: {
        key: API_KEY,
        q: 'Sydney',
        aqi: 'no'
      }
    });

    const responseData = await response.json();
    const temperature = responseData.current.temp_c;

    // Verify temperature format
    expect(typeof temperature).toBe('number');
    expect(Number.isFinite(temperature)).toBeTruthy();
    
    // Verify reasonable range for Sydney
    expect(temperature).toBeGreaterThanOrEqual(-5);
    expect(temperature).toBeLessThanOrEqual(45);
  });
});