import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClientesThunk, deleteClienteThunk } from '../redux/thunks/clientesThunks';
import { setFiltro } from '../redux/slices/clientes.slice';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import ExportButton from '../components/ExportButton';
import { Plus, Edit2, Trash2, TrendingUp } from 'lucide-react';

export default function ClientesList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { clientes, loading, filtro } = useSelector(state => state.clientes);
  const [deleteModal, setDeleteModal] = useState(null);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    dispatch(fetchClientesThunk());
  }, [dispatch]);

  const handleDelete = async (id, nombre) => {
    const success = await dispatch(deleteClienteThunk(id, nombre));
    if (success) {
      setDeleteModal(null);
      dispatch(fetchClientesThunk());
    }
  };

  const clientesFiltrados = clientes.filter(c =>
    c.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
    (c.telefono && c.telefono.includes(filtro))
  );

  const clientesPaginados = clientesFiltrados.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(clientesFiltrados.length / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Clientes</h1>
          <p className="text-slate-400 mt-1">Gestiona tu base de {clientes.length} clientes</p>
        </div>
        <div className="flex gap-3">
          <ExportButton
            tipo="clientes"
            datos={clientes}
            nombreArchivo="Clientes"
          />
          <Button
            variant="primary"
            onClick={() => navigate('/clientes/nuevo')}
          >
            <Plus size={20} className="inline mr-2" />
            Nuevo Cliente
          </Button>
        </div>
      </div>

      {/* Búsqueda */}
      <Card>
        <Input
          placeholder="Buscar por nombre o teléfono..."
          value={filtro}
          onChange={(e) => {
            dispatch(setFiltro(e.target.value));
            setPage(0);
          }}
        />
      </Card>

      {/* Tabla */}
      <Card noPadding>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 mx-auto text-blue-400 mb-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" opacity="0.25" />
                <path d="M4 12a8 8 0 018-8" opacity="0.75" />
              </svg>
            </div>
            <p className="text-slate-400">Cargando clientes...</p>
          </div>
        ) : clientesFiltrados.length === 0 ? (
          <div className="text-center py-12 px-6">
            <p className="text-slate-400 mb-4">No hay clientes registrados</p>
            <Button
              variant="secondary"
              onClick={() => navigate('/clientes/nuevo')}
            >
              Agregar primer cliente
            </Button>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="border-b border-slate-700 bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Nombre</th>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Teléfono</th>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Ciudad</th>
                  <th className="px-6 py-4 text-right text-slate-300 font-medium">Total Ventas</th>
                  <th className="px-6 py-4 text-right text-slate-300 font-medium">Saldo Pendiente</th>
                  <th className="px-6 py-4 text-center text-slate-300 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {clientesPaginados.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">{cliente.nombre}</p>
                        <p className="text-xs text-slate-400 mt-1">{cliente.domicilio || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {cliente.telefono || '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {cliente.ciudad || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Badge variant="info">
                        {cliente.total_ventas || 0} venta{(cliente.total_ventas || 0) !== 1 ? 's' : ''}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-medium ${(cliente.saldo_pendiente || 0) > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                        ${(cliente.saldo_pendiente || 0).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigate(`/clientes/${cliente.id}/editar`)}
                          className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteModal(cliente)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between bg-slate-900/50">
                <p className="text-slate-400 text-sm">
                  Mostrando {page * pageSize + 1}-{Math.min((page + 1) * pageSize, clientesFiltrados.length)} de {clientesFiltrados.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 0}
                    onClick={() => setPage(Math.max(0, page - 1))}
                  >
                    Anterior
                  </Button>
                  <span className="px-3 py-2 text-slate-400">
                    Página {page + 1} de {totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Confirmar eliminación"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleteModal(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => handleDelete(deleteModal?.id, deleteModal?.nombre)}
            >
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-slate-300">
          ¿Estás seguro de que deseas eliminar a <strong>{deleteModal?.nombre}</strong>?
        </p>
        <p className="text-slate-400 text-sm mt-2">
          Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  );
}
