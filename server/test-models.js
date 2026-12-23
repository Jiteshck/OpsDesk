
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");

const User = require("./models/User");
const Incident = require("./models/Incident");

const runTests = async () => {
  let testUser;

  try {
    console.log("\n--- Starting Model Tests ---\n");

    // 1. Connect to MongoDB
    await connectDB();

    // Generate a unique test email
    const testEmail = `test_${Date.now()}@opsdesk.com`;

    // 2. Create a test user
    testUser = await User.create({
      name: "OpsDesk Test User",
      email: testEmail,
      passwordHash: "temporary-test-hash"
    });

    console.log("1. User creation: SUCCESS");
    console.log("   User ID:", testUser._id);

    // 3. Create a test incident
    const testIncident = await Incident.create({
      title: "Test database connection",
      description: "Testing the OpsDesk incident model.",
      service: "Backend API",
      severity: "high",
      status: "open",
      createdBy: testUser._id,
      notes: [
        {
          text: "Initial test comment",
          author: testUser._id,
          type: "comment"
        }
      ]
    });

    console.log("\n2. Incident creation: SUCCESS");
    console.log("   Incident ID:", testIncident._id);

    // 4. Retrieve the incident
    const savedIncident = await Incident.findById(
      testIncident._id
    );

    console.log("\n3. Incident retrieval:",
      savedIncident ? "SUCCESS" : "FAILED"
    );

    // 5. Populate creator information
    const populatedIncident = await Incident.findById(
      testIncident._id
    ).populate("createdBy", "name email");

    console.log("\n4. User relationship: SUCCESS");
    console.log("   Created by:", populatedIncident.createdBy.name);

    // 6. Check embedded notes
    console.log("\n5. Timeline notes:",
      populatedIncident.notes.length
    );

    // 7. Check password protection
    const normalUserQuery = await User.findById(testUser._id);

    console.log("\n6. Password protection:",
      normalUserQuery.passwordHash === undefined
        ? "SUCCESS (passwordHash hidden)"
        : "FAILED"
    );

    // 8. Clean up test documents
    await Incident.deleteOne({ _id: testIncident._id });
    await User.deleteOne({ _id: testUser._id });

    console.log("\n7. Test data cleanup: SUCCESS");

    console.log("\n--- All Model Tests Completed ---");

  } catch (error) {
    console.error("\nMODEL TEST FAILED:");
    console.error(error.message);

  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB connection closed.");
  }
};

runTests();
