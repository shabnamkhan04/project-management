// config/adls.js
import { DataLakeServiceClient, StorageSharedKeyCredential } from "@azure/storage-file-datalake";
import dotenv from "dotenv";
dotenv.config();

const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const containerName = process.env.AZURE_CONTAINER_NAME;

if (!accountName || !accountKey) {
  console.error("❌ Missing Azure ADLS credentials in .env");
  process.exit(1);
}

const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
const serviceClient = new DataLakeServiceClient(
  `https://${accountName}.dfs.core.windows.net`,
  sharedKeyCredential
);

export const fileSystemClient = serviceClient.getFileSystemClient(containerName);
