// require("dotenv").config();

// const generateAdvisory =
// require("./vajrakavach_engine/advisoryEngine");

// const connectDB = require("./src/config/db");

// const Farmer = require("./src/models/Farmer");
// const Report = require("./src/models/Report");

// async function runScheduler() {

//   await connectDB();

//   console.log("Scheduler Started");

//   const farmers = await Farmer.find();

//   console.log(`Found ${farmers.length} farmers`);

//   for (const farmer of farmers) {

//   const lastReport = await Report.findOne({
//     farmerId: farmer._id
//   }).sort({ createdAt: -1 });

//   if (!lastReport) {

//   console.log(`${farmer.name} -> Generating first report`);

// const advisory = await generateAdvisory({
//   crop: farmer.crop,
//   sowingDate: farmer.sowingDate,
//   latitude: farmer.latitude,
//   longitude: farmer.longitude,
//   fieldCoordinates: farmer.fieldCoordinates || []
// });

// await Report.create({
//   farmerId: farmer._id,
//   farmerName: farmer.name,
//   advisory,
//   status: "Generated"
// });

// console.log(`${farmer.name} -> Report Created`);

//   // generate report here

// } else {

//   const now = new Date();

//   const diffDays =
//     (now - lastReport.createdAt) /
//     (1000 * 60 * 60 * 24);

//   if (diffDays >= 1) {

//     console.log(`${farmer.name} -> Generating new report`);

// const advisory = await generateAdvisory({
//   crop: farmer.crop,
//   sowingDate: farmer.sowingDate,
//   latitude: farmer.latitude,
//   longitude: farmer.longitude,
//   fieldCoordinates: farmer.fieldCoordinates || []
// });

// await Report.create({
//   farmerId: farmer._id,
//   farmerName: farmer.name,
//   advisory,
//   status: "Generated"
// });

// console.log(`${farmer.name} -> Report Created`);

//   } else {

//     console.log(
//       `${farmer.name} -> Skip`
//     );

//   }

// }

// }
// }

// runScheduler();


require("dotenv").config();

const crypto = require("crypto");

const generateAdvisory =
  require("./vajrakavach_engine/advisoryEngine");

const connectDB =
  require("./src/config/db");

const Farmer =
  require("./src/models/Farmer");

const Report =
  require("./src/models/Report");

const {
  generateSchedulerRunPdfs,
} = require("./src/services/schedulerPdfService");

const {
  createSchedulerRunXlsx,
} = require("./src/services/schedulerXlsxService");


async function runScheduler() {

  await connectDB();

  console.log("=================================");
  console.log("Vajrakavach Scheduler Started");
  console.log("=================================");

  // One unique ID for this complete scheduler run
  const schedulerRunId = crypto.randomUUID();

  console.log(`Scheduler Run ID: ${schedulerRunId}`);

  const farmers = await Farmer.find();

  console.log(`Found ${farmers.length} farmers`);

  let generatedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;


  // =========================================
  // STEP 1
  // GENERATE DUE REPORTS
  // =========================================

  for (const farmer of farmers) {

    try {

      const lastReport = await Report.findOne({
        farmerId: farmer._id
      }).sort({ createdAt: -1 });


      // =========================================
      // FIRST REPORT
      // =========================================

      if (!lastReport) {

        console.log(
          `${farmer.name} -> No previous report -> Generating first report`
        );

        const advisory = await generateAdvisory({
          crop: farmer.crop,
          sowingDate: farmer.sowingDate,
          latitude: farmer.latitude,
          longitude: farmer.longitude,
          fieldCoordinates: farmer.fieldCoordinates || []
        });


        await Report.create({
          farmerId: farmer._id,
          farmerName: farmer.name,
          advisory,
          status: "Generated",
          schedulerRunId
        });


        generatedCount++;

        console.log(
          `${farmer.name} -> First Report Created`
        );

      }


      // =========================================
      // EXISTING FARMER
      // =========================================

      else {

        const now = new Date();

        const diffDays =
          (now - lastReport.createdAt) /
          (1000 * 60 * 60 * 24);


        const reportIntervalDays =
          Number(farmer.reportIntervalDays) || 3;


        console.log(
          `${farmer.name} -> Last report: ${diffDays.toFixed(2)} days ago -> Interval: ${reportIntervalDays} days`
        );


        // =========================================
        // REPORT DUE
        // =========================================

        if (diffDays >= reportIntervalDays) {

          console.log(
            `${farmer.name} -> Report Due -> Generating new report`
          );


          const advisory = await generateAdvisory({
            crop: farmer.crop,
            sowingDate: farmer.sowingDate,
            latitude: farmer.latitude,
            longitude: farmer.longitude,
            fieldCoordinates: farmer.fieldCoordinates || []
          });


          await Report.create({
            farmerId: farmer._id,
            farmerName: farmer.name,
            advisory,
            status: "Generated",
            schedulerRunId
          });


          generatedCount++;

          console.log(
            `${farmer.name} -> New Report Created`
          );

        }


        // =========================================
        // NOT DUE
        // =========================================

        else {

          skippedCount++;

          console.log(
            `${farmer.name} -> Skip (Next report not due)`
          );

        }

      }

    } catch (error) {

      failedCount++;

      console.error(
        `${farmer.name} -> Scheduler Error:`,
        error.message
      );

      // Continue with the next farmer
      continue;
    }

  }


  // =========================================
  // STEP 2
  // GENERATE PDFs FOR THIS RUN
  // =========================================

  let pdfResults = [];

  try {

    if (generatedCount > 0) {

      console.log("");
      console.log(
        "Starting PDF generation for scheduler run..."
      );


      pdfResults =
        await generateSchedulerRunPdfs(
          schedulerRunId
        );

    } else {

      console.log("");
      console.log(
        "No new reports generated. PDF generation skipped."
      );

    }

  } catch (error) {

    console.error(
      "Batch PDF generation failed:",
      error.message
    );

  }


  // =========================================
  // STEP 3
  // CREATE XLSX MANIFEST
  // =========================================

  let xlsxResult = null;

  try {

    if (pdfResults.length > 0) {

      xlsxResult =
        await createSchedulerRunXlsx(
          schedulerRunId,
          pdfResults
        );

    } else {

      console.log(
        "No PDF results available. XLSX generation skipped."
      );

    }

  } catch (error) {

    console.error(
      "XLSX manifest generation failed:",
      error.message
    );

  }


  // =========================================
  // FINAL SUMMARY
  // =========================================

  console.log("");
  console.log("=================================");
  console.log("Scheduler Run Completed");
  console.log("=================================");

  console.log(`Run ID: ${schedulerRunId}`);
  console.log(`Reports Generated: ${generatedCount}`);
  console.log(`Farmers Skipped: ${skippedCount}`);
  console.log(`Farmers Failed: ${failedCount}`);

  if (pdfResults.length > 0) {

    const pdfSuccessCount =
      pdfResults.filter(
        (item) => item.success
      ).length;

    const pdfFailedCount =
      pdfResults.filter(
        (item) => !item.success
      ).length;

    console.log(
      `PDFs Generated: ${pdfSuccessCount}`
    );

    console.log(
      `PDFs Failed: ${pdfFailedCount}`
    );

  } else {

    console.log("PDFs Generated: 0");

  }


  if (xlsxResult) {

    console.log(
      `XLSX Manifest: ${xlsxResult.fileName}`
    );

    console.log(
      `XLSX Rows: ${xlsxResult.rowCount}`
    );

  } else {

    console.log(
      "XLSX Manifest: Not created"
    );

  }

  console.log("=================================");

}


// =========================================
// START SCHEDULER
// =========================================

runScheduler()
  .then(() => {

    console.log(
      "Scheduler Process Finished"
    );

    process.exit(0);

  })
  .catch((error) => {

    console.error(
      "Scheduler Fatal Error:",
      error
    );

    process.exit(1);

  });

