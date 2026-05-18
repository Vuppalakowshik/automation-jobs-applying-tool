require("dotenv").config();

const puppeteer = require("puppeteer");

(async () => {

  try {

    const browser = await puppeteer.launch({
      headless: false,

      userDataDir: "./user_data",

      defaultViewport: null,

      args: [
        "--start-maximized",
        "--disable-blink-features=AutomationControlled"
      ]
    });

    const page = await browser.newPage();

    // =========================
    // ANTI DETECTION
    // =========================

    await page.evaluateOnNewDocument(() => {

      Object.defineProperty(navigator, "webdriver", {
        get: () => false,
      });

    });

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

    // WAIT
    await new Promise(resolve =>
      setTimeout(resolve, 5000)
    );

    // =========================
    // LOGIN CHECK
    // =========================

    const currentUrl = page.url();

    console.log("Current URL:", currentUrl);

    if(
      currentUrl.includes("login") ||
      currentUrl.includes("nlogin")
    ) {

      console.log(
        "Please login manually first"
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
      // EXPERIENCE
      // =========================

      await page.click(
        'input[placeholder*="experience"]'
      );

      await new Promise(resolve =>
        setTimeout(resolve, 2000)
      );

      const expOptions = await page.$$(
        ".dropdownPrimary li"
      );

      if(expOptions[4]) {

        await expOptions[4].click();

        console.log("Experience selected");

      }

      // =========================
      // LOCATION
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

      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");

      console.log("Location selected");

      // =========================
      // SEARCH BUTTON
      // =========================

      await new Promise(resolve =>
        setTimeout(resolve, 3000)
      );

      await page.keyboard.press("Tab");

      await new Promise(resolve =>
        setTimeout(resolve, 1000)
      );

      await page.evaluate(() => {

        const buttons =
          Array.from(
            document.querySelectorAll("button")
          );

        const searchBtn = buttons.find(btn =>
          btn.innerText
            .toLowerCase()
            .includes("search")
        );

        if(searchBtn) {
          searchBtn.click();
        }

      });

      console.log("Search button clicked");

      // =========================
      // WAIT SEARCH RESULTS
      // =========================

      await new Promise(resolve =>
        setTimeout(resolve, 12000)
      );

      console.log("Jobs loaded");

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

          title.includes("sap abap")

          &&

          (
            location.includes("bengaluru")
            ||
            location.includes("bangalore")
            ||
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

      const processedJobs = new Set();

      for(const job of filteredJobs) {

        // SKIP DUPLICATES
        if(processedJobs.has(job.link)) {

          console.log(
            "Duplicate job skipped"
          );

          continue;
        }

        processedJobs.add(job.link);

        console.log("\n====================");
        console.log("Opening:", job.title);
        console.log("Company:", job.company);

        // =========================
        // OPEN JOB PAGE
        // =========================

        await page.goto(job.link, {
          waitUntil: "networkidle2"
        });

        console.log("Job page opened");

        // WAIT
        await new Promise(resolve =>
          setTimeout(resolve, 6000)
        );

        // =========================
        // SCROLL PAGE
        // =========================

        await page.evaluate(() => {

          window.scrollTo(
            0,
            document.body.scrollHeight / 2
          );

        });

        await new Promise(resolve =>
          setTimeout(resolve, 3000)
        );

        // =========================
        // CHECK ALREADY APPLIED
        // =========================

        const alreadyApplied =
          await page.evaluate(() => {

          const bodyText =
            document.body.innerText.toLowerCase();

          return (

            bodyText.includes("already applied")

            ||

            bodyText.includes("application sent")

            ||

            bodyText.includes("applied")

          );

        });

        if(alreadyApplied) {

          console.log(
            "Already applied. Skipping..."
          );

          continue;
        }

        // =========================
        // FIND APPLY BUTTON
        // =========================

        const applyButtons =
          await page.$$("button");

        let applyFound = false;

        for(const button of applyButtons) {

          const text =
            await page.evaluate(
              el => el.innerText.toLowerCase(),
              button
            );

          if(text.trim() === "apply") {

            console.log(
              "Apply button found"
            );

            await button.click();

            applyFound = true;

            console.log(
              "First apply clicked"
            );

            break;
          }

        }

        // =========================
        // APPLY RESULT
        // =========================

        if(!applyFound) {

          console.log(
            "Apply button not found"
          );

          continue;
        }

        // WAIT AFTER APPLY
        await new Promise(resolve =>
          setTimeout(resolve, 5000)
        );

        // =========================
        // FINAL APPLY POPUP
        // =========================

        const finalButtons =
          await page.$$("button");

        for(const button of finalButtons) {

          const text =
            await page.evaluate(
              el => el.innerText.toLowerCase(),
              button
            );

          if(

            text.includes("submit")

            ||

            text === "apply"

          ) {

            console.log(
              "Final submit clicked"
            );

            await button.click();

            break;
          }

        }

        // WAIT AFTER FINAL APPLY
        await new Promise(resolve =>
          setTimeout(resolve, 5000)
        );

        // SCREENSHOT
        await page.screenshot({
          path: `apply-${Date.now()}.png`,
          fullPage: true
        });

      }

      console.log("Automation completed");

    }

    // KEEP OPEN
    await new Promise(() => {});

  } catch(error) {

    console.log("ERROR OCCURRED:");
    console.log(error);

  }

})();