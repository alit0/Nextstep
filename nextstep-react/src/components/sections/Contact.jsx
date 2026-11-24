import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// Importar iconos individuales para reducir tamaño del bundle
import { faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons/faMapMarkerAlt';
import { faPhone } from '@fortawesome/free-solid-svg-icons/faPhone';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';
// Importar imagen con metadatos para mejor optimización
import contactImage from '../../assets/img/calzado-mano.jpg?width=1200&format=webp';
import './contact.css';
import { whatsappUrl } from '../../lib/whatsapp.js'; // Importar estilos específicos para contacto

/**
 * Componente Contact - Sección de contacto con formulario accesible
 * Implementa validación y feedback para mejor experiencia de usuario
 */
function Contact() {

  return (
    <section id="contacto" className="section contact parallax-section" aria-labelledby="contact-title" style={{backgroundImage: `url(${contactImage})`}}>
      <div className="parallax-overlay"></div>
      <div className="container">
        <h2 id="contact-title" className="section-title">Contacto</h2>
        <p className="section-subtitle">Estamos listos para ayudarte a mejorar tu calidad de vida</p>
        
        <div className="contact-container">
          {/* Panel de información de contacto */}
          <div className="contact-info-panel">
            <div className="contact-details-grid">
              <div className="contact-detail-item">
                <div className="contact-icon-wrapper">
                  <FontAwesomeIcon icon={faMapMarkerAlt} aria-hidden="true" className="contact-icon" />
                </div>
                <div className="contact-text">
                  <strong>Ubicación:</strong>
                  <a href="https://www.google.com/maps/search/?api=1&query=Col%C3%B3n+365%2C+Bel%C3%A9n+de+Escobar%2C+Buenos+Aires" target="_blank" rel="noopener noreferrer"><address>Colón 365 (planta alta), Belén de Escobar, Buenos Aires</address></a>

                </div>
              </div>
              
              <div className="contact-detail-item">
                <div className="contact-icon-wrapper">
                  <FontAwesomeIcon icon={faPhone} aria-hidden="true" className="contact-icon" />
                </div>
                <div className="contact-text">
                  <strong>WhatsApp:</strong>
                  <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp al +54 11 2401-1312">+54 11 2401-1312</a>
                </div>
              </div>                      
              
              <div className="contact-detail-item">
                <div className="contact-icon-wrapper">
                  <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" className="contact-icon" />
                </div>
                <div className="contact-text">
                  <strong>Email:</strong>
                  <a href="mailto:plantillasnextstep@gmail.com" aria-label="Enviar email a plantillasnextstep@gmail.com">plantillasnextstep@gmail.com</a>
                </div>
              </div>
            </div>
          </div>
          
          {/* Formulario de contacto */}
{/*           <div className="contact-form-container">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div 
                id="form-errors-alert" 
                className="sr-only" 
                aria-live="assertive"
                tabIndex="-1"
              >
                {Object.values(formErrors).length > 0 && 'Hay errores en el formulario. Por favor, corrígelos.'}
              </div>
              
              {submitSuccess && (
                <div className="success-message" role="alert">
                  Gracias por contactarnos. Te responderemos a la brevedad.
                </div>
              )}
              
              {submitError && (
                <div className="error-message" role="alert">
                  {submitError}
                </div>
              )}
              
              {isSubmitting && (
                <div className="info-message" role="status">
                  Enviando mensaje...
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Nombre completo <span className="required" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Ej: Juan Pérez"
                  value={formData.name}
                  onChange={handleChange}
                  className={`form-input ${formErrors.name ? 'error' : ''}`}
                  aria-required="true"
                  aria-invalid={!!formErrors.name}
                  aria-describedby={formErrors.name ? 'name-error' : undefined}
                />
                {formErrors.name && (
                  <div id="name-error" className="error-message" role="alert">
                    {formErrors.name}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email <span className="required" aria-hidden="true">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="ejemplo@correo.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-input ${formErrors.email ? 'error' : ''}`}
                  aria-required="true"
                  aria-invalid={!!formErrors.email}
                  aria-describedby={formErrors.email ? 'email-error' : undefined}
                />
                {formErrors.email && (
                  <div id="email-error" className="error-message" role="alert">
                    {formErrors.email}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Teléfono <span className="required" aria-hidden="true">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  placeholder="Ej: +54 11 12345678"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`form-input ${formErrors.phone ? 'error' : ''}`}
                  aria-required="true"
                  aria-invalid={!!formErrors.phone}
                  aria-describedby={formErrors.phone ? 'phone-error' : undefined}
                  inputMode="tel"
                />
                {formErrors.phone && (
                  <div id="phone-error" className="error-message" role="alert">
                    {formErrors.phone}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="message" className="form-label">
                  Mensaje <span className="required" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Escribe tu mensaje aquí (máximo 500 caracteres)"
                  value={formData.message}
                  onChange={handleChange}
                  className={`form-textarea ${formErrors.message ? 'error' : ''}`}
                  rows="5"
                  maxLength={MAX_MESSAGE_LENGTH}
                  aria-required="true"
                  aria-invalid={!!formErrors.message}
                  aria-describedby={formErrors.message ? 'message-error' : undefined}
                ></textarea>
                <div className="character-count">
                  {formData.message.length}/{MAX_MESSAGE_LENGTH} caracteres
                </div>
                {formErrors.message && (
                  <div id="message-error" className="error-message" role="alert">
                    {formErrors.message}
                  </div>
                )}
              </div>
              
              <button 
                type="submit" 
                className={`submit-button ${isSubmitting || !isFormValid ? 'disabled' : ''}`}
                disabled={isSubmitting || !isFormValid}
                title={isFormValid ? 'Enviar mensaje' : 'Complete todos los campos correctamente para enviar'}
              >
                <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" /> 
                {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
              </button>
            </form>
          </div> */}
        </div>
      </div>
    </section>
  );
}

export default Contact;
