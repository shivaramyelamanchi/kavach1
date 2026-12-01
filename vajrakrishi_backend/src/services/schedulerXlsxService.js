
// const ExcelJS = require("exceljs");
// const fs = require("fs");
// const path = require("path");

// async function createSchedulerRunXlsx(
//   schedulerRunId,
//   pdfResults
// ) {
//   if (!schedulerRunId) {
//     throw new Error("schedulerRunId is required");
//   }

//   if (!Array.isArray(pdfResults)) {
//     throw new TypeError("pdfResults must be an array");
//   }

//   const outputDir = path.join(
//     process.cwd(),
//     "scheduler_reports"
//   );

//   fs.mkdirSync(outputDir, { recursive: true });

//   const workbook = new ExcelJS.Workbook();

//   const worksheet =
//     workbook.addWorksheet("WhatsApp Dispatch");

//   // Columns for the operator manifest
//   worksheet.columns = [
//     {
//       header: "Report Date",
//       key: "reportDate",
//       width: 16,
//     },
//     {
//       header: "Farmer Name",
//       key: "farmerName",
//       width: 25,
//     },
//     {
//       header: "Farmer ID",
//       key: "farmerId",
//       width: 26,
//     },
//     {
//       header: "WhatsApp Number",
//       key: "mobile",
//       width: 18,
//     },
//     {
//       header: "Report ID",
//       key: "reportId",
//       width: 26,
//     },
//     {
//       header: "PDF File",
//       key: "pdfFileName",
//       width: 55,
//     },
//     {
//       header: "PDF Path",
//       key: "pdfPath",
//       width: 80,
//     },
//     {
//       header: "WhatsApp Status",
//       key: "whatsappStatus",
//       width: 20,
//     },
//     {
//       header: "Sent At",
//       key: "sentAt",
//       width: 22,
//     },
//   ];

//   const successfulResults = pdfResults.filter(
//     (item) => item.success
//   );

//   for (const item of successfulResults) {
//     worksheet.addRow({
//       reportDate: new Date(),
//       farmerName: item.farmerName,
//       farmerId: item.farmerId,
//       mobile: item.mobile,
//       reportId: item.reportId,
//       pdfFileName: item.pdfFileName,
//       pdfPath: item.pdfPath,
//       whatsappStatus: item.whatsappStatus || "PENDING",
//       sentAt: item.sentAt || null,
//     });
//   }

//   // Format date column
//   worksheet.getColumn("reportDate").numFmt =
//     "dd-mmm-yyyy";

//   worksheet.getColumn("sentAt").numFmt =
//     "dd-mmm-yyyy hh:mm";

//   // Freeze the header row
//   worksheet.views = [
//     {
//       state: "frozen",
//       ySplit: 1,
//     },
//   ];

//   // Add autofilter
//   worksheet.autoFilter = {
//     from: "A1",
//     to: "I1",
//   };

//   // Make header bold
//   worksheet.getRow(1).font = {
//     bold: true,
//   };

//   const fileName =
//     `WhatsApp_Dispatch_${schedulerRunId}.xlsx`;

//   const filePath =
//     path.join(outputDir, fileName);

//   await workbook.xlsx.writeFile(filePath);

//   console.log("");
//   console.log("=================================");
//   console.log("XLSX Manifest Created");
//   console.log("=================================");
//   console.log(`Scheduler Run ID: ${schedulerRunId}`);
//   console.log(`Rows: ${successfulResults.length}`);
//   console.log(`File: ${fileName}`);
//   console.log(`Path: ${filePath}`);
//   console.log("=================================");

//   return {
//     schedulerRunId,
//     fileName,
//     filePath,
//     rowCount: successfulResults.length,
//   };
// }

// module.exports = {
//   createSchedulerRunXlsx,
// };

const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

function buildWhatsAppLink(mobile, farmerName) {
  if (!mobile) {
    return null;
  }

  let number = String(mobile).replace(/\D/g, "");

  if (number.length === 10) {
    number = `91${number}`;
  }

  const message =
    `Namaste ${farmerName}, your Vajrakavach farm report is ready.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

async function createSchedulerRunXlsx(
  schedulerRunId,
  pdfResults
) {
  if (!schedulerRunId) {
    throw new Error("schedulerRunId is required");
  }

  if (!Array.isArray(pdfResults)) {
    throw new TypeError("pdfResults must be an array");
  }

  const outputDir = path.join(
    process.cwd(),
    "scheduler_reports"
  );

  fs.mkdirSync(outputDir, { recursive: true });

  const workbook = new ExcelJS.Workbook();

  const worksheet =
    workbook.addWorksheet("WhatsApp Dispatch");

  worksheet.columns = [
    {
      header: "Report Date",
      key: "reportDate",
      width: 16,
    },
    {
      header: "Farmer Name",
      key: "farmerName",
      width: 25,
    },
    {
      header: "WhatsApp Number",
      key: "mobile",
      width: 18,
    },
    {
      header: "WhatsApp",
      key: "whatsappLink",
      width: 18,
    },
    {
      header: "PDF",
      key: "pdfLink",
      width: 18,
    },
    {
      header: "PDF File",
      key: "pdfFileName",
      width: 55,
    },
    {
      header: "WhatsApp Status",
      key: "whatsappStatus",
      width: 20,
    },
    {
      header: "Sent At",
      key: "sentAt",
      width: 22,
    },
    {
      header: "Farmer ID",
      key: "farmerId",
      width: 26,
    },
    {
      header: "Report ID",
      key: "reportId",
      width: 26,
    },
    {
      header: "PDF Path",
      key: "pdfPath",
      width: 80,
    },
  ];

  const successfulResults = pdfResults.filter(
    (item) => item.success
  );

  for (const item of successfulResults) {
    const row = worksheet.addRow({
      reportDate: new Date(),
      farmerName: item.farmerName,
      mobile: item.mobile,
      pdfFileName: item.pdfFileName,
      whatsappStatus: item.whatsappStatus || "PENDING",
      sentAt: item.sentAt || null,
      farmerId: item.farmerId,
      reportId: item.reportId,
      pdfPath: item.pdfPath,
    });

    const whatsappLink = buildWhatsAppLink(
      item.mobile,
      item.farmerName
    );

    if (whatsappLink) {
      row.getCell("whatsappLink").value = {
        text: "📱 WhatsApp",
        hyperlink: whatsappLink,
      };
    } else {
      row.getCell("whatsappLink").value =
        "No Number";
    }
    
    if (item.pdfPath) {
  const pdfFolder = path.dirname(item.pdfPath);

  row.getCell("pdfLink").value = {
    text: "📎 SELECT PDF",
    hyperlink: `file:///${pdfFolder.replace(/\\/g, "/")}`,
  };
}
    else {
      row.getCell("pdfLink").value =
        "PDF unavailable";
    }
  }

  worksheet.getColumn("reportDate").numFmt =
    "dd-mmm-yyyy";

  worksheet.getColumn("sentAt").numFmt =
    "dd-mmm-yyyy hh:mm";

  worksheet.views = [
    {
      state: "frozen",
      ySplit: 1,
    },
  ];

  worksheet.autoFilter = {
    from: "A1",
    to: "K1",
  };

  worksheet.getRow(1).font = {
    bold: true,
  };

  const fileName =
    `WhatsApp_Dispatch_${schedulerRunId}.xlsx`;

  const filePath =
    path.join(outputDir, fileName);

  await workbook.xlsx.writeFile(filePath);

  console.log("");
  console.log("=================================");
  console.log("XLSX Manifest Created");
  console.log("=================================");
  console.log(`Scheduler Run ID: ${schedulerRunId}`);
  console.log(`Rows: ${successfulResults.length}`);
  console.log(`File: ${fileName}`);
  console.log(`Path: ${filePath}`);
  console.log("=================================");

  return {
    schedulerRunId,
    fileName,
    filePath,
    rowCount: successfulResults.length,
  };
}

module.exports = {
  createSchedulerRunXlsx,
};