
const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand
} = require("@aws-sdk/lib-dynamodb");

const app = express();

app.use(cors());
app.use(express.json());

const client = new DynamoDBClient({
  region: "ap-south-1"
});

const db = DynamoDBDocumentClient.from(client);
const TABLE_NAME = "todo-tasks";

app.get("/", (req, res) => {
  res.send("ToDo Backend is running!");
});

// Get all tasks
app.get("/tasks", async (req, res) => {
  try {
    const result = await db.send(
      new ScanCommand({ TableName: TABLE_NAME })
    );
    res.json(result.Items || []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to fetch tasks" });
  }
});

// Add task
app.post("/tasks", async (req, res) => {
  try {
    const { title } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Task title is required" });
    }

    const task = {
      id: randomUUID(),
      title: title.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };

    await db.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: task,
      ConditionExpression: "attribute_not_exists(id)"
    }));

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to add task" });
  }
});

// Edit task
app.put("/tasks/:id", async (req, res) => {
  try {
    const { title, completed } = req.body;

    if (typeof title !== "string" || !title.trim() ||
        typeof completed !== "boolean") {
      return res.status(400).json({ error: "Valid title and completed fields are required" });
    }

    const result = await db.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { id: req.params.id },
      UpdateExpression: "SET #title = :title, completed = :completed",
      ExpressionAttributeNames: { "#title": "title" },
      ExpressionAttributeValues: {
        ":title": title.trim(),
        ":completed": completed
      },
      ConditionExpression: "attribute_exists(id)",
      ReturnValues: "ALL_NEW"
    }));

    res.json(result.Attributes);
  } catch (error) {
    console.error(error);
    const status = error.name === "ConditionalCheckFailedException" ? 404 : 500;
    res.status(status).json({ error: "Unable to update task" });
  }
});

// Delete task
app.delete("/tasks/:id", async (req, res) => {
  try {
    await db.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { id: req.params.id },
      ConditionExpression: "attribute_exists(id)"
    }));

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error(error);
    const status = error.name === "ConditionalCheckFailedException" ? 404 : 500;
    res.status(status).json({ error: "Unable to delete task" });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ToDo Backend running on port ${PORT}`);
});
