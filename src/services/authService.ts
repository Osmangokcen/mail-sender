//import axios from "axios"; 

interface DataRequest<T> {
  data: T;
}

interface DataResponse<T> {
  data: T;
}

interface ErrorResponse {
  error: string;
  message: string;
  details?: any;
}


export interface ForgotPasswordPayload {
  email: string;
}

type ForgotPasswordResponse = DataResponse<{ message: string }>;


export const authService = {
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<ForgotPasswordResponse> => {
    
    // REQUEST (İSTEK) KISMI
    const requestBody: DataRequest<ForgotPasswordPayload> = {
      data: payload
    };

    console.log("API'ye Giden Standart Format:", JSON.stringify(requestBody, null, 2));

    

    await new Promise((resolve) => setTimeout(resolve, 1500));

    // RESPONSE (CEVAP) KISMI
    
    const mockResponse: ForgotPasswordResponse = {
      data: {
        message: "Sıfırlama bağlantısı e-posta adresinize gönderildi."
      }
    };

    return mockResponse;
  },
};