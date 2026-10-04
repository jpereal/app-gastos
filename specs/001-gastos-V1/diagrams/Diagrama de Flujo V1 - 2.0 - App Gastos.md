``` mermaid
flowchart TD

  

%% ===== ACCESO =====

LA["Landing Page"] --> LOG["Login"]

LA --> REGS["Registrarse"]

LOG --"Enlace a registro"--> REGS

REGS --"Enlace a login"--> LOG

  

REGS --> VAL_REGS{"¿Formulario valido y email libre?"}

VAL_REGS --"No: formulario invalido o email ya registrado"--> REGS

VAL_REGS --"Si: crea usuario con cod_pais, cod_moneda y cod_sexo opcional. Emite access + refresh"--> HOME

  

LOG --> RATE{"¿Mas de 5 intentos por minuto desde la misma IP?"}

RATE --"Si"--> BLOQ["HTTP 429. Se rechaza sin consultar BBDD"]

BLOQ --> LOG

RATE --"No"--> VAL_LOG{"¿Email y pass correctos?"}

VAL_LOG --"No: mensaje generico sin indicar si falla email o pass"--> LOG

VAL_LOG --"Si: emite access + refresh"--> HOME

  

%% Recuperacion de contraseña: fuera de V1

LOG -.-> V2_PASS["FUERA DE V1: recuperacion de contraseña por email. Se aborda en V2"]

  

%% ===== SESION =====

HOME["Home / Dashboard"] -.-> EXPL_SESION["!TRANSVERSAL! Si el access caduca, el interceptor llama a /auth/refresh y reintenta sin que el usuario lo note. Si el refresh tambien falla, se borran cookies y se vuelve al Login perdiendo lo no guardado."]

  

HOME --> BTN_PERF["Icono de perfil"]

HOME --> KPIS["KPIs"]

HOME --> L_GAST["Lista de gastos"]

HOME --> INSRT_GAST["Boton añadir gasto"]

  

%% ===== PERFIL =====

BTN_PERF -.-> EXPL_BTN_PERF["!DETALLE! Modulo flotante con: Ver perfil y Cerrar sesion"]

BTN_PERF --> VER_PERF["Datos del perfil: email, nombre, apellidos, sexo, pais, moneda. Campos bloqueados"]

BTN_PERF --> LOGOUT["Cerrar sesion"]

LOGOUT --"Revoca el refresh en BBDD y borra ambas cookies"--> LA

  

VER_PERF -.-> EXPL_VER_PERF["!DETALLE! El email y la moneda NO son editables en V1"]

VER_PERF --> EDIT_PERF["Editar perfil"]

EDIT_PERF --"Activa solo los campos editables"--> BTN_SAVE_PERF["Guardar cambios. Valida y lanza update"]

BTN_SAVE_PERF --> VER_PERF

  

VER_PERF --> BTN_CHNG_PASS["Cambiar contraseña"]

BTN_CHNG_PASS --"Modal con pass actual y pass nueva"--> BTN_SAVE_PASS["Valida pass actual, requisitos de la nueva y que sea distinta"]

BTN_SAVE_PASS --"Guarda el nuevo hash y REVOCA todos los refresh del usuario"--> LOG

  

VER_PERF --> BTN_DELT_USER["Eliminar usuario"]

BTN_DELT_USER --"Modal: se solicita la contraseña actual. Aviso de que la accion es irreversible"--> Q_DELT_USER{"¿Contraseña correcta?"}

Q_DELT_USER --"No"--> BTN_DELT_USER

Q_DELT_USER --"Si"--> DELT_USER["DELETE del usuario. ON DELETE CASCADE arrastra gastos y tokens en la misma transaccion"]

DELT_USER --> LA

  

%% ===== KPIS =====

KPIS -.-> EXPL_KPIS["!DETALLE! Acum. año en curso y Acum. mes en curso, en la moneda del usuario. Sin gastos en el periodo: valor 0"]

  

%% ===== LISTA =====

L_GAST -.-> EXPL_L_GAST["!DETALLE! Ultimos 20 gastos. Ver mas carga 20 mas conservando filtros y busqueda. Lupa: busca por dsc del gasto o por descripcion de categoria. Filtro: modal con selectores. Buscar o cambiar un filtro REINICIA la paginacion al primer bloque de 20."]

L_GAST --> Q_VACIO{"¿El usuario tiene gastos?"}

Q_VACIO --"No"--> VACIO["Estado vacio: KPIs a 0, lista vacia, lupa y filtros deshabilitados. Solo activo el boton de añadir gasto"]

Q_VACIO --"Si"--> GASTO["Item de gasto: Icono + dsc + valor"]

  

GASTO --"Pulsacion sobre el item"--> DETAIL_FORM_GASTO

GASTO --> MENU_GASTO["Icono ⋮ del item"]

MENU_GASTO --"Opcion Eliminar"--> DELT_GASTO["Modal de confirmacion. Si: DELETE y refresco de lista y KPIs. No: vuelve a la lista"]

DELT_GASTO --> L_GAST

MENU_GASTO -.-> V2_LONGPRESS["FUERA DE V1: pulsacion larga como atajo. V2 o V3"]

  

%% ===== FORMULARIO DE GASTO =====

INSRT_GAST --> NEW_FORM_GASTO["Formulario vacio en modo alta"]

NEW_FORM_GASTO -.-> EXPL_NEW["!DETALLE! Campos: dsc, valor, fecha y categoria. Categoria de N1 obligatoria, N2 y N3 opcionales. La moneda se hereda del perfil y no se muestra."]

NEW_FORM_GASTO --> BTN_SAVE_NEW["Guardar. Valida y hace INSERT"]

BTN_SAVE_NEW --> HOME

  

DETAIL_FORM_GASTO["Formulario en modo detalle: datos cargados por id, campos bloqueados"]

DETAIL_FORM_GASTO --> BTN_EDIT["Editar gasto"]

BTN_EDIT --"Desbloquea los campos"--> BTN_SAVE_EDIT["Guardar. Solo lanza UPDATE si hay cambios reales"]

BTN_SAVE_EDIT --> HOME

DETAIL_FORM_GASTO --> BTN_DELT_GASTO["Eliminar gasto"]

BTN_DELT_GASTO --"Modal de confirmacion"--> DELT_GASTO

DETAIL_FORM_GASTO --"Volver"--> HOME

NEW_FORM_GASTO --"Cancelar"--> HOME

  

%% ===== ERRORES =====

ERR["Componente transversal de mensajes"] -.-> EXPL_ERR["!TRANSVERSAL! Toast o banner para errores de validacion, de red y de backend. Nunca expone detalles tecnicos al usuario."]

  

style EXPL_BTN_PERF stroke-dasharray: 1

style EXPL_VER_PERF stroke-dasharray: 1

style EXPL_KPIS stroke-dasharray: 1

style EXPL_L_GAST stroke-dasharray: 1

style EXPL_NEW stroke-dasharray: 1

style EXPL_SESION stroke-dasharray: 1

style EXPL_ERR stroke-dasharray: 1

style V2_PASS stroke-dasharray: 5,fill:#f5f5f5

style V2_LONGPRESS stroke-dasharray: 5,fill:#f5f5f5
```