import ApiResponse from "../responses/api-response.js";

export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const result = schema.safeParse({
        body: req.body ?? {},
        params: req.params ?? {},
        query: req.query ?? {},
      });

      if (!result.success) {
        return res.status(400).json(
          new ApiResponse(
            false,
            null,
            result.error.issues.map((issue) => issue.message),
          ),
        );
      }

      req.body = result.data.body;
      req.params = result.data.params;

      Object.defineProperty(req, "query", {
        value: result.data.query,
        writable: true,
        configurable: true,
        enumerable: true,
      });

      next();
    } catch (error) {
      next(error);
    }
  };
};
