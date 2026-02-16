import { Injectable, signal, computed } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { LoginRequest, LoginResponse } from "../../shared/models/auth.model";
import { tap } from "rxjs";


@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  // Signal para gestionar el estado del rol
  private _currentRole = signal<string | null>(this.getRole());

  // Signal computado para saber si es admin el usuario
  public isAdmin = computed(() => this._currentRole() === 'ADMIN');

  constructor(private http: HttpClient) { }

  // LOGIN Y LOGOUT

  login(data: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data)
      .pipe(
        tap(res => {
          localStorage.setItem('token', res.token);
          // Actualizamos la señal al loguearse para que toda la app se entere
          this._currentRole.set(this.getRole());
        })
      );
  }

  logout() {
    localStorage.removeItem('token');
  }

  // METODOS DE ACCESO AL TOKEN

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLogged(): boolean {
    return !!this.getToken();
  }

  // METODOS DE EXTRACCIÓN DE DATOS DEL JWT

  // Metodo para obtener el rol
  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const values = this.decodeToken(token);
      const roles: string[] = values.roles; // Asumiendo que el backend envía 'roles'

      if (!roles || roles.length === 0) return null;

      const rol = roles[0];
      return rol.startsWith('ROLE_') ? rol.replace('ROLE_', '') : rol;
    } catch (e) { return null; }
  }

  // Metodo para obtener el nombre de usuario de un usuario
  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      const values = JSON.parse(decodedPayload);

      // 'sub' es el standard JWT para el "Subject" (el usuario)
      return values.sub;
    } catch (e) {
      return null;
    }
  }

  // METODOS DE PERMISOS

  getPermissions(): string[] {
    const token = this.getToken();
    if (!token) return [];

    try {
      const values = this.decodeToken(token);
      // Retorna el array de permisos o un array vacío si no existe
      return values.permissions || [];
    } catch (e) { return []; }
  }

  hasPermission(permission: string): boolean {
    if (!this.isLogged()) return false;

    // Si es ADMIN, tiene permiso para todo (bypass)
    if (this.isAdmin()) return true;

    // Si no es admin, buscamos en su lista de permisos explícitos
    const userPermissions = this.getPermissions();
    return userPermissions.includes(permission);
  }

  // METODO AUXILIAR PRIVADO

  private decodeToken(token: string): any {
    const payload = token.split('.')[1];
    const decodedJson = atob(payload);
    return JSON.parse(decodedJson);
  }
}