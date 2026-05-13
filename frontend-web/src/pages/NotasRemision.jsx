import { useState } from 'react';
import { Download, FileText, Edit3 } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

export default function NotasRemision() {
  const [modo, setModo] = useState('inicio'); // 'inicio', 'manual', 'plantilla'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Notas de Remisión</h1>
        <p className="text-slate-400 mt-1">Genera y descarga notas de remisión en PDF</p>
      </div>

      {modo === 'inicio' && (
        <>
          {/* Opciones principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Generar con datos manuales */}
            <Card className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-700/50 hover:border-blue-600/70 transition-all cursor-pointer"
              onClick={() => setModo('manual')}
            >
              <div className="text-center space-y-4">
                <div className="inline-block p-4 bg-blue-500/20 rounded-lg">
                  <Edit3 size={40} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Generar Manual</h3>
                  <p className="text-slate-400 text-sm mt-2">
                    Ingresa los datos de forma manual y genera la nota de remisión en PDF
                  </p>
                </div>
                <Button variant="primary" className="w-full">
                  Crear Nota
                </Button>
              </div>
            </Card>

            {/* Descargar plantilla */}
            <Card className="bg-gradient-to-br from-green-900/30 to-green-800/20 border border-green-700/50 hover:border-green-600/70 transition-all cursor-pointer"
              onClick={() => setModo('plantilla')}
            >
              <div className="text-center space-y-4">
                <div className="inline-block p-4 bg-green-500/20 rounded-lg">
                  <Download size={40} className="text-green-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Descargar Plantilla</h3>
                  <p className="text-slate-400 text-sm mt-2">
                    Descarga una plantilla de nota de remisión para completar manualmente
                  </p>
                </div>
                <Button variant="primary" className="w-full">
                  Descargar
                </Button>
              </div>
            </Card>
          </div>

          {/* Información */}
          <Card title="ℹ️ Información">
            <div className="space-y-3 text-slate-300 text-sm">
              <p>
                <strong>Notas de Remisión</strong> es un documento que acompaña la entrega de productos. Contiene información del cliente, detalle de productos, cantidades y precios.
              </p>
              <p>
                Puedes generar las notas de dos formas:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li><strong>Generación Manual:</strong> Ingresa todos los datos y genera el PDF directamente</li>
                <li><strong>Plantilla Excel:</strong> Descarga una plantilla para completar offline y guardar como referencia</li>
              </ul>
              <p className="text-slate-400 text-xs">
                Las notas de remisión generadas desde el historial de ventas se descargan automáticamente como PDF.
              </p>
            </div>
          </Card>
        </>
      )}

      {modo === 'manual' && (
        <Card title="Generar Nota Manual">
          <div className="space-y-6">
            <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6 text-center">
              <FileText size={48} className="mx-auto text-blue-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">En Desarrollo</h3>
              <p className="text-slate-400 mb-6">
                Esta funcionalidad estará disponible en la próxima versión.
                <br />
                Puedes generar notas de remisión desde el historial de ventas por ahora.
              </p>
              <Button
                variant="secondary"
                onClick={() => setModo('inicio')}
              >
                Volver
              </Button>
            </div>
          </div>
        </Card>
      )}

      {modo === 'plantilla' && (
        <Card title="Descargar Plantilla">
          <div className="space-y-6">
            <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-6 text-center">
              <Download size={48} className="mx-auto text-green-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Plantilla en Desarrollo</h3>
              <p className="text-slate-400 mb-6">
                La plantilla de nota de remisión estará disponible en la próxima versión.
                <br />
                Estamos preparando un documento Excel editable con todos los campos necesarios.
              </p>
              <Button
                variant="secondary"
                onClick={() => setModo('inicio')}
              >
                Volver
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
