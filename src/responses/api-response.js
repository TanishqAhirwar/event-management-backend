class ApiResponse {
  constructor(success, data = null, message = "") {
    this.success = success;
    this.message = message;
    this.data = data;
  }
}

export default ApiResponse;