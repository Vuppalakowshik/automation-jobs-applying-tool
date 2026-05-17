require("dotenv").config();

const puppeteer = require("puppeteer");

(async () => {

  try {

    const browser = await puppeteer.launch({
      headless: false,

      userDataDir: "./user_data",

      defaultViewport: null,

      args: ["--start-maximized"]
    });

    const page = await browser.newPage();

    // =========================
    // OPEN NAUKRI
    // =========================

    await page.goto(
      "https://www.naukri.com/",
      {
        waitUntil: "networkidle2"
      }
    );

    console.log("Naukri opened");

    // WAIT FEW SECONDS
    await new Promise(resolve =>
      setTimeout(resolve, 5000)
    );

    // =========================
    // CHECK LOGIN STATUS
    // =========================

    const currentUrl = page.url();

    console.log("Current URL:", currentUrl);

    // =========================
    // LOGIN CHECK
    // =========================

    if(currentUrl.includes("login")) {

      console.log(
        "Please login manually with OTP"
      );

    } else {

      console.log(
        "Already logged in"
      );

      // =========================
      // OPEN HOMEPAGE
      // =========================

      await page.goto(
        "https://www.naukri.com/",
        {
          waitUntil: "networkidle2"
        }
      );

      console.log("Homepage opened");

      // WAIT
      await new Promise(resolve =>
        setTimeout(resolve, 3000)
      );

      // =========================
      // ENTER KEYWORD
      // =========================

      await page.waitForSelector(
        'input[placeholder*="keyword"]'
      );

      await page.click(
        'input[placeholder*="keyword"]'
      );

      await page.keyboard.type(
        "SAP ABAP Developer",
        { delay: 100 }
      );

      console.log("Keyword entered");

      // =========================
      // ENTER EXPERIENCE
      // =========================

      await page.click(
        'input[placeholder*="experience"]'
      );

      await new Promise(resolve =>
        setTimeout(resolve, 2000)
      );

      // EXPERIENCE OPTIONS
      const expOptions = await page.$$(
        ".dropdownPrimary li"
      );

      // 3-4 years option
      if(expOptions[4]) {

        await expOptions[4].click();

        console.log("Experience selected");

      }

      // =========================
      // ENTER LOCATION
      // =========================

      await page.click(
        'input[placeholder*="location"]'
      );

      await page.keyboard.type(
        "Bengaluru",
        { delay: 100 }
      );

      await new Promise(resolve =>
        setTimeout(resolve, 2000)
      );

      // SELECT LOCATION
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");

      console.log("Location selected");

      // =========================
      // CLICK SEARCH
      // =========================

      // WAIT FOR SEARCH BUTTON

// =========================
// CLICK SEARCH BUTTON
// =========================

// WAIT LITTLE
await new Promise(resolve =>
  setTimeout(resolve, 3000)
);

// PRESS TAB TO TRIGGER FORM EVENTS
await page.keyboard.press("Tab");

await new Promise(resolve =>
  setTimeout(resolve, 1000)
);

// FIND SEARCH BUTTON
// CLICK SEARCH BUTTON DIRECTLY

await page.evaluate(() => {

  const buttons =
    Array.from(document.querySelectorAll("button"));

  const searchBtn = buttons.find(btn =>
    btn.innerText.toLowerCase().includes("search")
  );

  if(searchBtn) {
    searchBtn.click();
  }

});

console.log("Search button clicked");
await new Promise(resolve =>
  setTimeout(resolve, 10000)
);

console.log("Waiting completed");

      // =========================
      // WAIT FOR RESULTS
// WAIT FOR SEARCH RESULTS

await new Promise(resolve =>
  setTimeout(resolve, 12000)
);

console.log("Jobs loaded");
      // =========================
      // =========================

      // =========================
      // EXTRACT JOBS
      // =========================

      const jobs = await page.evaluate(() => {

        const data = [];

        const cards =
          document.querySelectorAll(
            ".srp-jobtuple-wrapper"
          );

        cards.forEach(card => {

          const title =
            card.querySelector(".title")
              ?.innerText || "";

          const company =
            card.querySelector(".comp-name")
              ?.innerText || "";

          const experience =
            card.querySelector(".exp-wrap")
              ?.innerText || "";

          const location =
            card.querySelector(".locWdth")
              ?.innerText || "";

          const link =
            card.querySelector(".title")
              ?.href || "";

          data.push({
            title,
            company,
            experience,
            location,
            link
          });

        });

        return data;

      });

      console.log("Extracted Jobs:");
      console.log(jobs);

      // =========================
      // FILTER JOBS
      // =========================

      const filteredJobs = jobs.filter(job => {

        const title =
          job.title.toLowerCase();

        const location =
          job.location.toLowerCase();

        return (

          (
            title.includes("sap abap")
          )

          &&

          (
            location.includes("bengaluru") ||
            location.includes("bangalore") ||
            location.includes("remote")
          )

        );

      });

      console.log(
        `Matching jobs found: ${filteredJobs.length}`
      );

      // =========================
      // APPLY LOOP
      // =========================

      for(const job of filteredJobs) {

        console.log("\n====================");
        console.log("Opening:", job.title);
        console.log("Company:", job.company);

        // OPEN JOB PAGE
        await page.goto(job.link, {
          waitUntil: "networkidle2"
        });

        // WAIT
        await new Promise(resolve =>
          setTimeout(resolve, 5000)
        );

        // APPLY BUTTON
        const applyButton = await page.$(
          'button[title="Apply"]'
        );

        if(applyButton) {

          console.log("Applying...");

          await applyButton.click();

          console.log("Applied Successfully");

        } else {

          console.log(
            "Apply button not found"
          );

        }

        // WAIT BEFORE NEXT JOB
        await new Promise(resolve =>
          setTimeout(resolve, 5000)
        );

      }

      console.log("Automation completed");

    }

    // KEEP BROWSER OPEN
    await new Promise(() => {});

  } catch(error) {

    console.log("ERROR OCCURRED:");
    console.log(error);

  }

})();