import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { createClienteThunk, updateClienteThunk, fetchClienteByIdThunk } from '../redux/thunks/clientesThunks';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { ArrowLeft } from 'lucide-react';

export default function ClienteForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const { loading } = useSelector(state => state.clientes);

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    domicilio: '',
    ciudad: '',
    descuento_personalizado: ''
  });
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(!!id);

  useEffect(() => {
    if (id) {
      loadCliente();
    }
  }, [id]);

  const loadCliente = async () => {
    const cliente = await dispatch(fetchClienteByIdThunk(id));
    if (cliente) {
      setFormData({
        nombre: cliente.nombre || '',
        telefono: cliente.telefono || '',
        domicilio: cliente.domicilio || '',
        ciudad: cliente.ciudad || '',
        descuento_personalizado: ''
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (formData.telefono && !/^[0-9\s\-\+\(\)]{7,}$/.test(formData.telefono)) {
      newErrors.telefono = 'Teléfono inválido';
    }

    if (formData.descuento_personalizado && (isNaN(formData.descuento_personalizado) || parseFloat(formData.descuento_personalizado) < 0 || parseFloat(formData.descuento_personalizado) > 100)) {
      newErrors.descuento_personalizado = 'Descuento debe estar entre 0 y 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const datos = {
      nombre: formData.nombre.trim(),
      telefono: formData.telefono || null,
      domicilio: formData.domicilio || null,
      ciudad: formData.ciudad || null,
      ...(formData.descuento_personalizado && {
        descuento_personalizado: parseFloat(formData.descuento_personalizado)
      })
    };

    let success;
    if (isEditing) {
      success = await dispatch(updateClienteThunk(id, datos));
    } else {
      success = await dispatch(createClienteThunk(datos));
    }

    if (success) {
      navigate('/clientes');
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/clientes')}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
      >
        <ArrowLeft size={20} />
        Volver a Clientes
      </button>

      <Card title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nombre Completo"
            placeholder="Ej: Juan García Rodríguez"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            error={errors.nombre}
            required
          />

          <Input
            label="Teléfono"
            placeholder="Ej: +503 7777 8888 o 77778888"
            name="telefono"
            value={formData.telefono}
            onChange={handleChange}
            error={errors.telefono}
            helperText="Formato flexible: con espacios, guiones o símbolos"
          />

          <Input
            label="Domicilio"
            placeholder="Dirección de entrega"
            name="domicilio"
            value={formData.domicilio}
            onChange={handleChange}
          />

          <Input
            label="Ciudad"
            placeholder="Ciudad o zona"
            name="ciudad"
            value={formData.ciudad}
            onChange={handleChange}
          />

          <Input
            label="Descuento Personalizado (%)"
            type="number"
            placeholder="Ej: 5 para 5%"
            name="descuento_personalizado"
            value={formData.descuento_personalizado}
            onChange={handleChange}
            error={errors.descuento_personalizado}
            min="0"
            max="100"
            step="0.01"
            helperText="Descuento aplicado automáticamente a todas las compras"
          />

          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <p className="text-sm text-slate-300">
              <strong>Información:</strong> Los descuentos por volumen se calculan automáticamente en cada venta.
              Si defines un descuento personalizado aquí, se aplicará el mayor de los dos.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              {isEditing ? 'Guardar Cambios' : 'Crear Cliente'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/clientes')}
              disabled={loading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
