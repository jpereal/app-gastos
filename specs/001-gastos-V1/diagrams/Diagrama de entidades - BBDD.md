```mermaid
  
erDiagram

    d_pais     ||--o{ f_usuario : "reside en"

    d_moneda   ||--o{ f_usuario : "opera en"

    d_sexo     ||--o{ f_usuario : "opcional"

    f_usuario  ||--o{ f_gasto : "registra (CASCADE)"

    f_usuario  ||--o{ refresh_token : "sesiones (CASCADE)"

    d_moneda   ||--o{ f_gasto : "foto historica"

    d_categoria ||--o{ f_gasto : "clasifica"

    d_categoria ||--o{ d_categoria : "categoria hija cuelga de categoria padre"

  

    f_usuario {

        uuid id_user PK

        text email UK

        text pass_hash

        text nombre

        text apellidos

        smallint cod_sexo FK

        char cod_pais FK

        char cod_moneda FK

        timestamptz fecha_registro

        timestamptz fecha_baja

        timestamptz updated_at

    }

  

    f_gasto {

        bigint id_gasto PK

        uuid id_user FK

        text dsc_gasto

        numeric value_gasto

        char cod_moneda FK

        int cod_categoria FK

        date fecha_gasto

        timestamptz created_at

        timestamptz updated_at

    }

  

    d_categoria {

        int cod_categoria PK

        int cod_padre FK

        smallint nivel

        text dsc_categoria

        smallint orden

        boolean activo

    }

  

    refresh_token {

        uuid id PK

        uuid id_user FK

        uuid id_familia

        text token_hash UK

        timestamptz expira_en

        timestamptz usado_en

        timestamptz revocado_en

    }

  

    d_pais {

        char cod_pais PK

        text dsc_pais

        boolean activo

    }

  

    d_moneda {

        char cod_moneda PK

        text dsc_moneda

        text simbolo

    }

  

    d_sexo {

        smallint cod_sexo PK

        text dsc_sexo

    }
```