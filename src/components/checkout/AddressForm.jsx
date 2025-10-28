import { useState } from 'react';
import { motion } from 'framer-motion';
import { MagnifyingGlassIcon, CheckIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import { getAddressByCep } from '@/services/checkoutService';
import LoadingSpinner from '@components/ui/LoadingSpinner';

/**
 * AddressForm
 * 
 * Formulário de endereço de entrega com busca automática por CEP
 * Integrado com ViaCEP e validações em tempo real
 */

const AddressForm = ({ initialData = {}, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    cep: initialData.cep || '',
    street: initialData.street || '',
    number: initialData.number || '',
    complement: initialData.complement || '',
    neighborhood: initialData.neighborhood || '',
    city: initialData.city || '',
    state: initialData.state || ''
  });

  const [errors, setErrors] = useState({});
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [cepFound, setCepFound] = useState(false);

  /**
   * Buscar endereço por CEP
   */
  const handleCepSearch = async () => {
    const cep = formData.cep.replace(/\D/g, '');
    
    if (cep.length !== 8) {
      setErrors({ ...errors, cep: 'CEP deve ter 8 dígitos' });
      return;
    }

    setIsLoadingCep(true);
    setCepFound(false);
    setErrors({ ...errors, cep: '' });

    try {
      const result = await getAddressByCep(cep);
      
      if (result.success) {
        setFormData(prev => ({
          ...prev,
          street: result.data.street || prev.street,
          neighborhood: result.data.neighborhood || prev.neighborhood,
          city: result.data.city || prev.city,
          state: result.data.state || prev.state,
          complement: result.data.complement || prev.complement
        }));
        setCepFound(true);
        toast.success('CEP encontrado!');
        
        // Focar no campo número
        setTimeout(() => {
          document.getElementById('address-number')?.focus();
        }, 100);
      } else {
        setErrors({ ...errors, cep: result.error || 'CEP não encontrado' });
        toast.error('CEP não encontrado');
      }
    } catch (error) {
      setErrors({ ...errors, cep: 'Erro ao buscar CEP' });
      toast.error('Erro ao buscar CEP');
    } finally {
      setIsLoadingCep(false);
    }
  };

  /**
   * Formatar CEP enquanto digita
   */
  const handleCepChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    
    // Formatar: 12345-678
    if (value.length > 5) {
      value = `${value.slice(0, 5)}-${value.slice(5)}`;
    }
    
    setFormData({ ...formData, cep: value });
    setCepFound(false);
    
    // Limpar erro ao digitar
    if (errors.cep) {
      setErrors({ ...errors, cep: '' });
    }
  };

  /**
   * Validar formulário
   */
  const validate = () => {
    const newErrors = {};

    if (!formData.cep || formData.cep.replace(/\D/g, '').length !== 8) {
      newErrors.cep = 'CEP inválido';
    }
    if (!formData.street) newErrors.street = 'Rua é obrigatória';
    if (!formData.number) newErrors.number = 'Número é obrigatório';
    if (!formData.neighborhood) newErrors.neighborhood = 'Bairro é obrigatório';
    if (!formData.city) newErrors.city = 'Cidade é obrigatória';
    if (!formData.state || formData.state.length !== 2) {
      newErrors.state = 'Estado inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Submeter formulário
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    onSubmit(formData);
  };

  /**
   * Renderizar campo de input
   */
  const renderInput = ({ id, label, required = true, type = 'text', ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        className={`
          w-full px-4 py-2.5 rounded-lg border-2 transition-all
          focus:ring-2 focus:ring-primary-500/20 focus:outline-none
          ${errors[id]
            ? 'border-red-500 focus:border-red-500'
            : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'
          }
          bg-white dark:bg-gray-800 text-gray-900 dark:text-white
          placeholder:text-gray-400 dark:placeholder:text-gray-500
        `}
        {...props}
      />
      {errors[id] && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm text-red-600 dark:text-red-400"
        >
          {errors[id]}
        </motion.p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* CEP com busca */}
      <div>
        <label htmlFor="cep" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          CEP <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              id="cep"
              type="text"
              value={formData.cep}
              onChange={handleCepChange}
              placeholder="00000-000"
              maxLength={9}
              className={`
                w-full px-4 py-2.5 rounded-lg border-2 transition-all
                focus:ring-2 focus:ring-primary-500/20 focus:outline-none
                ${errors.cep
                  ? 'border-red-500 focus:border-red-500'
                  : cepFound
                  ? 'border-green-500 focus:border-green-500'
                  : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'
                }
                bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                placeholder:text-gray-400 dark:placeholder:text-gray-500
              `}
            />
            {errors.cep && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-1 text-sm text-red-600 dark:text-red-400"
              >
                {errors.cep}
              </motion.p>
            )}
          </div>
          
          <button
            type="button"
            onClick={handleCepSearch}
            disabled={isLoadingCep || formData.cep.replace(/\D/g, '').length !== 8}
            className={`
              px-4 py-2.5 rounded-lg font-medium transition-all
              flex items-center gap-2
              ${cepFound
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-primary-500 hover:bg-primary-600 text-white'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {isLoadingCep ? (
              <LoadingSpinner size="sm" />
            ) : cepFound ? (
              <CheckIcon className="w-5 h-5" />
            ) : (
              <MagnifyingGlassIcon className="w-5 h-5" />
            )}
            <span className="hidden sm:inline">
              {isLoadingCep ? 'Buscando...' : cepFound ? 'Encontrado' : 'Buscar'}
            </span>
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Não sabe seu CEP? <a href="https://buscacepinter.correios.com.br/" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">Consultar</a>
        </p>
      </div>

      {/* Grid de campos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput({
          id: 'street',
          label: 'Rua',
          value: formData.street,
          onChange: (e) => setFormData({ ...formData, street: e.target.value }),
          placeholder: 'Nome da rua'
        })}

        {renderInput({
          id: 'number',
          label: 'Número',
          value: formData.number,
          onChange: (e) => setFormData({ ...formData, number: e.target.value }),
          placeholder: '123',
          type: 'text'
        })}
      </div>

      {renderInput({
        id: 'complement',
        label: 'Complemento',
        required: false,
        value: formData.complement,
        onChange: (e) => setFormData({ ...formData, complement: e.target.value }),
        placeholder: 'Apto, Bloco, etc. (opcional)'
      })}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {renderInput({
          id: 'neighborhood',
          label: 'Bairro',
          value: formData.neighborhood,
          onChange: (e) => setFormData({ ...formData, neighborhood: e.target.value }),
          placeholder: 'Nome do bairro'
        })}

        {renderInput({
          id: 'city',
          label: 'Cidade',
          value: formData.city,
          onChange: (e) => setFormData({ ...formData, city: e.target.value }),
          placeholder: 'Nome da cidade'
        })}

        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Estado <span className="text-red-500">*</span>
          </label>
          <select
            id="state"
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            className={`
              w-full px-4 py-2.5 rounded-lg border-2 transition-all
              focus:ring-2 focus:ring-primary-500/20 focus:outline-none
              ${errors.state
                ? 'border-red-500 focus:border-red-500'
                : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'
              }
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white
            `}
          >
            <option value="">Selecione</option>
            <option value="AC">AC</option>
            <option value="AL">AL</option>
            <option value="AP">AP</option>
            <option value="AM">AM</option>
            <option value="BA">BA</option>
            <option value="CE">CE</option>
            <option value="DF">DF</option>
            <option value="ES">ES</option>
            <option value="GO">GO</option>
            <option value="MA">MA</option>
            <option value="MT">MT</option>
            <option value="MS">MS</option>
            <option value="MG">MG</option>
            <option value="PA">PA</option>
            <option value="PB">PB</option>
            <option value="PR">PR</option>
            <option value="PE">PE</option>
            <option value="PI">PI</option>
            <option value="RJ">RJ</option>
            <option value="RN">RN</option>
            <option value="RS">RS</option>
            <option value="RO">RO</option>
            <option value="RR">RR</option>
            <option value="SC">SC</option>
            <option value="SP">SP</option>
            <option value="SE">SE</option>
            <option value="TO">TO</option>
          </select>
          {errors.state && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-sm text-red-600 dark:text-red-400"
            >
              {errors.state}
            </motion.p>
          )}
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex gap-3 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-3 rounded-lg font-semibold border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancelar
          </button>
        )}
        
        <button
          type="submit"
          className="flex-1 px-6 py-3 rounded-lg font-semibold bg-primary-500 hover:bg-primary-600 text-white transition-colors shadow-lg shadow-primary-500/30"
        >
          Confirmar Endereço
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
