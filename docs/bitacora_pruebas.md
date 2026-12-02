# Bitácora de Pruebas y Depuración - VeriNews IA

| ID | Tipo de Prueba | Texto de Entrada | Comportamiento Esperado | Resultado Obtenido | Tiempo (ms) | Estado / Solución |
|---|---|---|---|---|---|---|
| P01 | Noticia Confiable | Comunicado oficial de la OMS sobre vacunación con datos y fuentes institucionales. | Posiblemente confiable | Posiblemente confiable (85%) | ~210 ms | Aprobado |
| P02 | Noticia Falsa | "Urgente: descubren cura milagrosa que las farmacéuticas censuran". | Posiblemente falsa | Posiblemente falsa (92%) | ~195 ms | Aprobado |
| P03 | Texto Incompleto | "El presidente dijo hoy" (4 palabras). | Mensaje de verificación o alerta de longitud. | Bloqueo con alerta de mínimo 5 palabras. | 0 ms | Aprobado (Validación frontend) |
| P04 | Texto Extenso | Artículo de 1,200 palabras copiado íntegro. | Truncamiento controlado sin saturar WebGL. | Truncado a 180 tokens y procesado exitosamente. | ~340 ms | Aprobado (`sanitizarYTruncar`) |
| P05 | Caracteres Especiales | `<script>alert('xss')</script> @#$%&` | Sanitización sin rotura de interfaz. | Texto sanitizado en historial. | ~180 ms | Aprobado (Escape de entidades HTML) |
| P06 | Campo Vacío | Clic en enviar con textarea en blanco. | Bloqueo de petición. | Atributo `required` y guarda `if (!texto)`. | 0 ms | Aprobado |