import { prisma } from "../lib/prisma.js";
import { randomBytes } from "crypto";

export class ProjectServiceError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export const createProject = async ({
  name,
  userId,
  isPaid = false,
}: {
  name: string;
  userId: string;
  isPaid?: boolean;
}) => {
  // Enforce free/paid project limits
  const userProjects = await prisma.project.count({ where: { userId } });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ProjectServiceError("User not found");

  if (!isPaid && userProjects >= 1) {
    throw new ProjectServiceError(
      "Free users can only create one project. Upgrade for more."
    );
  }

  // Only one project with the same name per user
  const existing = await prisma.project.findUnique({ where: { userId_name: { userId, name } } });
  if (existing) throw new ProjectServiceError("Project name already exists.");

  // Create project
  const project = await prisma.project.create({
    data: { name, userId, isPaid },
  });

  // Generate single API key
  const apiKey = randomBytes(32).toString("hex");
  await prisma.projectApiKey.create({
    data: { key: apiKey, projectId: project.id },
  });

  return {
    id: project.id,
    name: project.name,
    isPaid: project.isPaid,
    apiKey,
  };
};
