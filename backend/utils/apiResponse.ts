export const success = (data: any, message = "Success") => ({
  status: "success",
  message,
  data,
});

export const error = (message = "An error occurred.", statusCode = 500) => ({
  status: "error",
  message,
  statusCode,
});
