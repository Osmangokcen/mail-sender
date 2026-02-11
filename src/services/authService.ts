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

export interface ResetPasswordPayload {
  token: string;   //url den alınan token
  password: string;   //kullanıcının yeni şifresi
}


export const authService = {
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    
    const requestBody: DataRequest<ForgotPasswordPayload> = { data: payload };

    console.log("API Request:", JSON.stringify(requestBody, null, 2));

    await new Promise((resolve) => setTimeout(resolve, 1000));
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    
    const requestBody: DataRequest<ResetPasswordPayload> = { data: payload };//payload'a gönderdiğim veriyi "data"anahtarının altına koyar

    console.log("API Request (Reset Password):", JSON.stringify(requestBody, null, 2));
    //f12 bas ve kontrol et gönderdi mi diye

    await new Promise((resolve) => setTimeout(resolve, 1000));

  },
};

