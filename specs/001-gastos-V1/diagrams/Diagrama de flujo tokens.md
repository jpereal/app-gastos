# Diagrama de flujos de token — App de Control de Gastos, V1

Diagrama de apoyo de `plan.md`. Cubre el ciclo completo de los tokens de sesión:
emisión, uso en cada petición, refresco con rotación, detección de reuso y los
tres cierres explícitos.

---

```mermaid
flowchart TD

%% ===== EMISION =====
START(["Usuario sin sesion"]) --> AUTH["POST /auth/login o /auth/register"]
AUTH --> AUTH_OK{"¿Credenciales validas?"}
AUTH_OK --"No"--> AUTH_FAIL["401 generico. No se emite nada"]
AUTH_FAIL --> START
AUTH_OK --"Si"--> EMIT["Emite par de tokens"]

EMIT -.-> EXPL_EMIT["ACCESS: JWT firmado, 15 min, payload = sub + iat + exp. NO se guarda en BBDD.<br>REFRESH: 7 dias, se guarda HASHEADO en tabla refresh_token con id_familia."]
EMIT --> SETCOOKIE["Set-Cookie x2: HttpOnly, Secure, SameSite=Lax"]
SETCOOKIE -.-> EXPL_COOKIE["El navegador SOBRESCRIBE la cookie anterior del mismo nombre.<br>Angular no lee ni escribe nunca: son HttpOnly."]
SETCOOKIE --> SESION(["Sesion activa"])

%% ===== ARRANQUE DE LA APP =====
BOOT(["Angular arranca o recarga"]) --> ME["GET /auth/me con withCredentials"]
ME --> ME_OK{"¿Respuesta?"}
ME_OK --"200"--> FILL["Rellena el signal usuarioActual"] --> SESION
ME_OK --"401"--> TO_LOGIN

%% ===== PETICION NORMAL =====
SESION --> REQ["Peticion a la API. El navegador adjunta las cookies solo"]
REQ --> GUARD{"Guard: ¿firma valida y exp vigente?"}

GUARD --"Firma invalida (cookie manipulada)"--> R401["401"]
GUARD --"Valida"--> OK["Extrae sub -> req.user.sub<br>La consulta filtra SIEMPRE por ese id_user"]
OK --> SESION

GUARD --"Caducada (>15 min)"--> R401
R401 --> INTERCEPT["Interceptor de Angular captura el 401"]

%% ===== REFRESH =====
INTERCEPT --> CODE{"¿Codigo PASSWORD_INCORRECTA?"}
CODE --"Si (contraseña actual mal escrita al cambiarla o al dar de baja)"--> NOREFRESH["No refresca. El componente muestra el error"]
CODE --"No"--> REFRESH["POST /auth/refresh"]
REFRESH --> CHK{"Comprueba el refresh en BBDD"}

CHK --"No existe"--> DEAD
CHK --"usado_en != null (token ya usado: alguien lo copio)"--> REUSE["REUSO DETECTADO"]
CHK --"revocado_en != null (sesion cerrada o familia revocada)"--> DEAD
CHK --"expira_en pasado (caducado: revoca ese token)"--> DEAD
CHK --"Valido y sin usar"--> ROTATE["Rotacion: marca el actual como usado y emite un par nuevo"]
ROTATE -.-> EXPL_ROTATE["El marcado es condicional (usado_en IS NULL): si otra petición lo rotó antes, se trata como reuso (EM-027)"]

ROTATE --> SETCOOKIE2["Set-Cookie x2 nuevas"] --> RETRY["Reintenta la peticion original"]
RETRY --> SESION
RETRY -.-> EXPL_RETRY["El usuario no percibe nada: la pantalla se pinta con normalidad."]

REUSE --> REVOKE_FAM["Revoca TODA la familia de tokens del usuario"] --> DEAD
DEAD["Se borran ambas cookies (Max-Age=0)"] --> TO_LOGIN(["Redirige al Login. Se pierde lo no guardado"])

%% ===== CIERRES EXPLICITOS =====
SESION --> LOGOUT["POST /auth/logout"]
LOGOUT --> REVOKE1["Revoca ese refresh en BBDD + borra cookies"] --> TO_LOGIN
REVOKE1 -.-> EXPL_LOGOUT["Borrar solo la cookie NO basta: el refresh seguiria siendo valido si alguien lo copio.<br>No requiere access_token válido: funciona con el acceso caducado (EM-026)."]

SESION --> CHPASS["PATCH /usuarios/me/password"]
CHPASS --> REVOKE_ALL["Revoca TODOS los refresh del usuario"] --> TO_LOGIN
REVOKE_ALL -.-> EXPL_CHPASS["Es lo que cierra la sesion en los demas dispositivos."]

SESION --> DELUSER["DELETE /usuarios/me"]
DELUSER --> CASCADE["ON DELETE CASCADE elimina usuario, gastos y tokens"] --> TO_LOGIN

style EXPL_EMIT stroke-dasharray: 1
style EXPL_COOKIE stroke-dasharray: 1
style EXPL_RETRY stroke-dasharray: 1
style EXPL_ROTATE stroke-dasharray: 1
style EXPL_LOGOUT stroke-dasharray: 1
style EXPL_CHPASS stroke-dasharray: 1
style REUSE fill:#fbeaea,stroke:#c94c4c
style REVOKE_FAM fill:#fbeaea,stroke:#c94c4c
```

---

## Leyenda de caminos

| Camino | Resultado |
|---|---|
| Credenciales válidas | Se emite el par de tokens y arranca la sesión |
| Access válido | La consulta se ejecuta filtrando por el `sub` del token |
| Access caducado | El interceptor refresca y reintenta, de forma transparente |
| Firma inválida | 401, mismo tratamiento que un token caducado |
| `401 PASSWORD_INCORRECTA` | No es sesión caducada: no se refresca y el componente muestra el error |
| Refresh válido | Rotación: se anula el anterior y se emite uno nuevo |
| Refresh caducado | Se revoca ese token, se borran las cookies y se vuelve al login |
| Refresh revocado | 401 y se borran las cookies, sin revocar la familia |
| Refresh reusado | Se revoca la familia completa de tokens del usuario |
| Cierre de sesión | Se revoca ese refresh y se borran las cookies |
| Cambio de contraseña | Se revocan todos los refresh del usuario |
| Baja de cuenta | Borrado en cascada de usuario, gastos y tokens |
