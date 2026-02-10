interface ErrorBody {
  status: number;
  type: string;
  detail: string;
}

interface ErrorResponse {
  errors: ErrorBody[];
}

interface DataRequest<T> {
  data: T;
}

interface DataResponse<T> {
  data: T;
}

export interface ForgotPasswordPayload {
  email: string;
}



export const authService = {
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    
    const requestBody: DataRequest<ForgotPasswordPayload> = { data: payload };

    console.log("API Request:", JSON.stringify(requestBody, null, 2));

    await new Promise((resolve) => setTimeout(resolve, 1000));

  
  },
};