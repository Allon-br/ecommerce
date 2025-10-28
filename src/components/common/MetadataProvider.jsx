import { useEffect } from 'react';

/**
 * Componente para inicializar o sistema de metadata
 * Simplificado - Metadata agora é gerenciada diretamente pela API
 */
const MetadataProvider = ({ children }) => {
  // Metadata simplificada - pode ser expandida conforme necessário
  useEffect(() => {
    // Log inicial
    console.log('MetadataProvider inicializado');
  }, []);

  return <>{children}</>;
};

export default MetadataProvider;


