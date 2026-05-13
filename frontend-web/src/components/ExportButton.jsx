import { Download } from 'lucide-react';
import {
  exportarVentas,
  exportarClientes,
  exportarPagos,
  exportarReportes,
  exportarBackupCompleto
} from '../utils/excelExport';

/**
 * Componente reutilizable para botón de descarga Excel
 * @param {String} tipo - Tipo de exportación: 'ventas', 'clientes', 'pagos', 'reportes', 'backup'
 * @param {Array|Object} datos - Datos a exportar
 * @param {String} nombreArchivo - Nombre personalizado del archivo (opcional)
 */
export default function ExportButton({ tipo, datos, nombreArchivo, className = '' }) {
  const handleExport = async () => {
    try {
      switch (tipo) {
        case 'ventas':
          exportarVentas(datos, nombreArchivo || 'Ventas_Historial');
          break;
        case 'clientes':
          exportarClientes(datos, nombreArchivo || 'Clientes');
          break;
        case 'pagos':
          exportarPagos(datos, nombreArchivo || 'Pagos_Realizados');
          break;
        case 'reportes':
          exportarReportes(datos, nombreArchivo || 'Reportes');
          break;
        case 'backup':
          exportarBackupCompleto(datos, nombreArchivo || 'Backup_Completo');
          break;
        default:
          console.error('Tipo de exportación no válido:', tipo);
      }
    } catch (error) {
      console.error('Error al exportar:', error);
      alert('Error al descargar el archivo. Intenta nuevamente.');
    }
  };

  const obtenerTexto = () => {
    switch (tipo) {
      case 'ventas':
        return 'Descargar Ventas';
      case 'clientes':
        return 'Descargar Clientes';
      case 'pagos':
        return 'Descargar Pagos';
      case 'reportes':
        return 'Descargar Reportes';
      case 'backup':
        return 'Descargar Backup';
      default:
        return 'Descargar Excel';
    }
  };

  return (
    <button
      onClick={handleExport}
      className={`flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors ${className}`}
      title="Descargar datos en formato Excel"
    >
      <Download size={18} />
      {obtenerTexto()}
    </button>
  );
}
