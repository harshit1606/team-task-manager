import { body, param, query, validationResult } from "express-validator";

export function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, msg: e.msg })),
    });
  }
  next();
}

export const signupRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

export const loginRules = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

export const projectCreateRules = [
  body("name").trim().notEmpty().withMessage("Project name is required"),
  body("description").optional().isString(),
  body("memberIds")
    .optional()
    .isArray()
    .withMessage("memberIds must be an array"),
];

export const projectIdRules = [
  param("id").isMongoId().withMessage("Invalid project id"),
];

export const taskCreateRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").optional().isString(),
  body("projectId").isMongoId().withMessage("Valid projectId is required"),
  body("assignedTo").isMongoId().withMessage("Valid assignee is required"),
  body("status")
    .optional()
    .isIn(["Todo", "In Progress", "Done"])
    .withMessage("Invalid status"),
  body("dueDate").isISO8601().withMessage("Valid dueDate is required"),
];

export const taskIdRules = [param("id").isMongoId().withMessage("Invalid task id")];

export const tasksQueryRules = [
  query("projectId").isMongoId().withMessage("Valid projectId query is required"),
];
