import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt } from '@fortawesome/free-solid-svg-icons/faShieldAlt';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons/faArrowLeft';
import '../components/sections/privacy-policy.css';
import '../components/sections/privacy-navigation.css';

function PrivacyPage() {
  // Fixed date: update it whenever the policy text changes.
  const lastUpdated = '26 de noviembre de 2026';

  return (
    <div className="privacy-page-container">
      <div className="privacy-header">
        <div className="header-nav-buttons">
          <Link to="/" className="back-button">
            <FontAwesomeIcon icon={faArrowLeft} /> Volver al inicio
          </Link>
        </div>
      </div>
      
      <section id="privacidad" className="section privacy-policy" aria-labelledby="privacy-title">
        <div className="container">
          <h2 id="privacy-title" className="section-title">
            <FontAwesomeIcon icon={faShieldAlt} className="privacy-icon" /> Política de Privacidad
          </h2>
          <p className="section-subtitle">Última actualización: {lastUpdated}</p>
          
          <div className="privacy-content">
            <div className="privacy-section">
              <h3>1. Información General</h3>
              <p>
                Esta política explica qué datos tuyos recibimos en Nextstep ("nosotros"), para qué los usamos y
                cómo los cuidamos, tanto cuando entras a nuestro sitio web next-step.com.ar como cuando usas
                nuestro bot de Messenger.
              </p>
              <p>
                <strong>Información de contacto:</strong><br />
                Email: plantillasnextstep@gmail.com<br />
                Sitio web: next-step.com.ar<br />
                Aplicación: Nextstep Bot de Messenger
              </p>
            </div>
            
            <div className="privacy-section">
              <h3>2. Información que Recopilamos</h3>
              
              <h4>2.1 Información proporcionada directamente</h4>
              <ul>
                <li>Mensajes que envías a través del bot</li>
                <li>Información de perfil básica de Facebook/Messenger (nombre, ID de usuario)</li>
                <li>Cualquier información que compartas voluntariamente durante las conversaciones</li>
              </ul>
              
              <h4>2.2 Información recopilada automáticamente</h4>
              <ul>
                <li>Datos de uso del bot (frecuencia de uso, comandos utilizados)</li>
                <li>Información técnica (tipo de dispositivo, hora de acceso)</li>
                <li>Datos de interacción con el bot</li>
                <li>Cuando navegas el sitio, datos de uso: qué páginas abres, dónde haces clic, desde qué
                  dispositivo y navegador entras y desde qué zona aproximada. Los recibimos a través de las
                  herramientas que se explican en la sección 5</li>
              </ul>
            </div>
            
            <div className="privacy-section">
              <h3>3. Cómo Utilizamos tu Información</h3>
              <p>Utilizamos la información recopilada para:</p>
              <ul>
                <li>Proporcionar y mejorar nuestros servicios de bot</li>
                <li>Responder a tus consultas y solicitudes</li>
                <li>Personalizar tu experiencia con el bot</li>
                <li>Realizar análisis para mejorar la funcionalidad</li>
                <li>Cumplir con obligaciones legales</li>
              </ul>
            </div>
            
            <div className="privacy-section">
              <h3>4. Compartir Información</h3>
              <p>
                No vendemos, intercambiamos ni transferimos tu información personal a terceros, excepto:
              </p>
              <ul>
                <li>Cuando sea requerido por ley</li>
                <li>Para proteger nuestros derechos legales</li>
                <li>Con proveedores de servicios que nos ayudan a operar el bot (bajo estrictos acuerdos de confidencialidad)</li>
              </ul>
            </div>
            
            <div className="privacy-section">
              <h3>5. Cookies y Herramientas de Medición del Sitio Web</h3>
              <p>
                El sitio usa cookies de dos servicios externos. Nos sirven para saber cómo se usa la página y si
                nuestros anuncios funcionan.
              </p>
              <ul>
                <li>
                  <strong>Microsoft Clarity</strong>, de Microsoft, graba cómo se mueven los visitantes por el
                  sitio y arma mapas de calor con los clics. Lo usamos para mejorar el diseño de la página.
                  Microsoft explica qué hace con esos datos en su <a href="https://privacy.microsoft.com/es-es/privacystatement" target="_blank" rel="noopener noreferrer">declaración de privacidad</a>.
                </li>
                <li>
                  El <strong>píxel de Meta</strong>, de la empresa dueña de Facebook e Instagram, registra cada
                  visita y cada clic en el botón de WhatsApp. Lo usamos para medir nuestros anuncios en esas
                  redes. Meta lo explica en su <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">política de privacidad</a>.
                </li>
              </ul>
              <p>
                No les enviamos a estas herramientas tu nombre, tu teléfono ni datos sobre tu salud. Si nos
                escribes por WhatsApp desde el sitio, esa conversación queda además sujeta a la política de
                privacidad de WhatsApp.
              </p>
              <p>
                Puedes bloquear o borrar las cookies desde la configuración de tu navegador. Para decidir qué
                datos usa Meta en los anuncios que ves, entra a la configuración de anuncios de tu cuenta de
                Facebook o Instagram.
              </p>
            </div>

            <div className="privacy-section">
              <h3>6. Almacenamiento y Seguridad</h3>
              <ul>
                <li>Implementamos medidas de seguridad técnicas y organizativas apropiadas</li>
                <li>Los datos se almacenan de forma segura y se accede a ellos solo cuando es necesario</li>
                <li>Mantenemos tu información solo durante el tiempo necesario para los fines descritos</li>
              </ul>
            </div>
            
            <div className="privacy-section">
              <h3>7. Tus Derechos</h3>
              <p>Tienes derecho a:</p>
              <ul>
                <li>Acceder a tu información personal</li>
                <li>Solicitar corrección de datos inexactos</li>
                <li>Solicitar la eliminación de tus datos</li>
                <li>Oponerte al procesamiento de tus datos</li>
                <li>Solicitar la portabilidad de tus datos</li>
              </ul>
              <p>Para ejercer estos derechos, contáctanos en: plantillasnextstep@gmail.com</p>
            </div>
            
            <div className="privacy-section">
              <h3>8. Eliminación de Datos</h3>
              <p>
                Puedes solicitar la eliminación de tus datos en cualquier momento. 
                Para más información, consulta nuestras <Link to="/eliminacion-datos/">Instrucciones de Eliminación de Datos de Usuario</Link>.
              </p>
            </div>
            
            <div className="privacy-section">
              <h3>9. Menores de Edad</h3>
              <p>
                Nuestro servicio no está dirigido a menores de 13 años. No recopilamos conscientemente 
                información personal de menores de 13 años.
              </p>
            </div>
            
            <div className="privacy-section">
              <h3>10. Cambios en esta Política</h3>
              <p>
                Nos reservamos el derecho de actualizar esta política de privacidad. 
                Te notificaremos sobre cambios significativos a través del bot o por email.
              </p>
            </div>
            
            <div className="privacy-section">
              <h3>11. Contacto</h3>
              <p>
                Si tienes preguntas sobre esta política de privacidad, contáctanos en:<br />
                Email: plantillasnextstep@gmail.com
              </p>
            </div>
            
            <div className="privacy-footer">
              <p>
                Tratamos tus datos según la Ley 25.326 de Protección de Datos Personales de Argentina.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      <div className="privacy-footer-nav">
        <Link to="/" className="back-button">
          <FontAwesomeIcon icon={faArrowLeft} /> Volver al inicio
        </Link>
      </div>
    </div>
  );
}

export default PrivacyPage;
