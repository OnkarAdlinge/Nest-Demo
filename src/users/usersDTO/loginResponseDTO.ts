export class LoginResponseDTO {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  authToken: string;
}
