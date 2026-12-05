import { useState } from "react";

export default function ContactPage() {
  // NIEUW: Bewaart de foutmeldingen en de formulierstatus.
  const [fouten, setFouten] = useState({});
  const [status, setStatus] = useState("");

  // Creates a list with the form fields that need validation
  const velden = [
    {
      id: "naam",
      boodschap: "Vul minimaal 2 tekens in."
    },
    {
      id: "email",
      boodschap: "Vul een geldig e-mailadres in."
    },
    {
      id: "bericht",
      boodschap: "Schrijf minimaal 10 tekens."
    }
  ];

  // Runs this code when the user clicks the submit button
  function versturen(event) {
    // Prevents the form from actually being sent or refreshing the page
    event.preventDefault();

    // NIEUW: Haalt het formulier op en verzamelt de fouten.
    const form = event.currentTarget;
    const nieuweFouten = {};

    // Goes through every field in the velden array
    velden.forEach((veld) => {
      const input = form.elements.namedItem(veld.id);

      // Checks if the input follows the HTML validation rules
      if (!input.checkValidity()) {
        nieuweFouten[veld.id] = veld.boodschap;
      }
    });

    // NIEUW: Slaat de foutmeldingen op in de state.
    setFouten(nieuweFouten);

    // Checks if one or more fields are invalid
    if (Object.keys(nieuweFouten).length > 0) {
      setStatus("Er zijn nog fouten in het formulier.");
      return;
    }

    // NIEUW: Toont een melding na succesvolle validatie.
    setStatus("Het formulier is geldig. Bedankt!");

    // Clears all fields after a successful submission
    form.reset();
  }

  return (
    <section id="contact">
      {/* Groups all contact form content together */}

      <h2>Contact</h2>

      <p>
        Via dit formulier kun je contact met mij opnemen.
      </p>

      {/* Creates the contact form */}
      <form id="contact-form" noValidate onSubmit={versturen}>

        {/* Label connected to the name input */}
        <label htmlFor="naam">Naam</label>

        <input
          type="text"
          id="naam"
          name="naam"
          required
          minLength={2}
          aria-describedby="naam-error"
          aria-invalid={Boolean(fouten.naam)}
        />

        {/* Shows an accessible error message for the name field */}
        <span id="naam-error" role="alert">
          {fouten.naam}
        </span>

        {/* Label connected to the email input */}
        <label htmlFor="email">E-mail</label>

        <input
          type="email"
          id="email"
          name="email"
          required
          aria-describedby="email-error"
          aria-invalid={Boolean(fouten.email)}
        />

        {/* Shows an accessible error message for the email field */}
        <span id="email-error" role="alert">
          {fouten.email}
        </span>

        {/* Label connected to the message field */}
        <label htmlFor="bericht">Bericht</label>

        <textarea
          id="bericht"
          name="bericht"
          required
          minLength={10}
          aria-describedby="bericht-error"
          aria-invalid={Boolean(fouten.bericht)}
        />

        {/* Shows an accessible error message for the message field */}
        <span id="bericht-error" role="alert">
          {fouten.bericht}
        </span>

        {/* Submits the form when clicked */}
        <button type="submit">Versturen</button>

        {/* Shows a general form status such as a success message */}
        <p id="form-status" aria-live="polite">
          {status}
        </p>

      </form>
    </section>
  );
}