import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/db.js";
import Test from "../models/Test.js";
import User from "../models/User.js";
const tests = [
  ["CBP", 300, "Hematology"],
  ["ESR", 200, "Hematology"],
  ["MP", 250, "Microbiology"],
  ["WIDAL", 150, "Microbiology"],
  ["S BILIRUBIN", 200, "Biochemistry"],
  ["DENGUE", 650, "Microbiology"],
  ["CRP", 350, "Immunology"],
  ["ASO", 400, "Immunology"],
  ["R.A FACTOR", 300, "Immunology"],
  ["BLOOD GROUPING", 100, "Hematology"],
  ["HIV", 400, "Serology"],
  ["HBSAG", 200, "Serology"],
  ["VDRL", 200, "Serology"],
  ["HCV", 600, "Serology"],
  ["RBS", 100, "Diabetes"],
  ["FBS/PLBS", 150, "Diabetes"],
  ["UREA", 200, "Biochemistry"],
  ["S CREATININE", 200, "Biochemistry"],
  ["URIC ACID", 350, "Biochemistry"],
  ["AEC", 200, "Hematology"],
  ["CALCIUM", 250, "Biochemistry"],
  ["LFT", 650, "Profile"],
  ["LIPID PROFILE", 650, "Profile"],
  ["S/E", 600, "Profile"],
  ["RFT", 600, "Profile"],
  ["ANC", 1200, "Hematology"],
  ["SURGICAL PROFILE", 1600, "Profile"],
  ["FEVER PROFILE", 900, "Profile"],
  ["HBA1C", 700, "Diabetes"],
  ["TFT", 650, "Profile"],
  ["TSH", 500, "Hormone"],
  ["MANTOUX", 200, "Microbiology"],
  ["BT/CT", 200, "Hematology"],
  ["SEMEN ANALYSIS", 500, "Pathology"],
  ["STOOL EXAMINATION", 500, "Pathology"],
  ["CUE", 200, "Pathology"],
  ["URINE CULTURE", 1000, "Microbiology"],
  ["BLOOD CULTURE", 1000, "Microbiology"],
  ["UPT", 150, "Pathology"],
  ["PT/INR/APTT", 1600, "Hematology"],
  ["VITAMIN D", 1500, "Vitamin"],
  ["INFERTILITY PROFILE", 2500, "Profile"],
  ["ECG", 300, "Cardiology"],
  ["CKMB", 1400, "Cardiology"],
  ["TROP T", 1500, "Cardiology"],
  ["TROP I", 1200, "Cardiology"],
  ["BETA HCG", 1200, "Hormone"],
  ["VITAMIN B12", 1200, "Vitamin"],
  ["X-RAY", 500, "Imaging"],
  ["LH", 700, "Hormone"],
  ["FSH", 700, "Hormone"],
  ["S PROLACTIN", 700, "Hormone"],
].map(([name, price, category]) => ({
  name,
  price,
  category,
  description: `${name} diagnostic test available at Sai Ram Diagnostic Center.`,
  isAvailable: true,
}));
try {
  await connectDatabase();
  await Test.bulkWrite(
    tests.map((test) => ({
      updateOne: {
        filter: { name: test.name },
        update: { $set: test },
        upsert: true,
      },
    })),
  );
  console.log(`Seeded ${tests.length} diagnostic tests.`);
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.findOneAndUpdate(
      { email: process.env.ADMIN_EMAIL.toLowerCase() },
      {
        $set: {
          name: process.env.ADMIN_NAME || "Administrator",
          email: process.env.ADMIN_EMAIL,
          phone: process.env.ADMIN_PHONE || "",
          password,
          role: "admin",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    console.log(`Admin account seeded: ${process.env.ADMIN_EMAIL}`);
  } else
    console.log(
      "Admin not created. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run the seed again.",
    );
  process.exit(0);
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}
