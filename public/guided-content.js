import {pilotCards} from './pilot-guidance.js';
const cards = {
  "No conoces todavía el hotel. Pide uno con recepción las 24 horas.": {
    "answer": "Busco un hotel que tenga recepción las veinticuatro horas.",
    "title": "Un hotel por encontrar",
    "choice": {
      "question": "Buscas un hotel cualquiera con piscina. ¿Qué frase expresa ese requisito?",
      "options": [
        {
          "id": "guided-0",
          "text": "Busco un hotel que tenga piscina.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Busco el hotel que ya reservé.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "El hotel donde estoy tiene piscina.",
          "correct": false
        }
      ]
    }
  },
  "Ya conoces el hotel Sol. Explica a una amiga por qué lo recomiendas.": {
    "answer": "Te recomiendo el hotel Sol, que tiene recepción toda la noche.",
    "title": "Un hotel conocido",
    "choice": {
      "question": "¿Qué frase describe un hotel que ya conoces?",
      "options": [
        {
          "id": "guided-0",
          "text": "El hotel Sol, que tiene terraza, está cerca.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Busco uno que tenga terraza.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Ojalá encuentre uno con terraza.",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Forma la recomendación. Empieza con «Te recomiendo».",
      "steps": [
        "Te recomiendo",
        "el hotel Sol,",
        "que tiene",
        "recepción toda la noche."
      ]
    }
  },
  "El único alojamiento disponible queda lejos. Negocia una alternativa sin perder el requisito del transporte.": {
    "answer": "Me serviría uno más alejado siempre que hubiera un autobús nocturno. ¿Podría comprobarlo?",
    "title": "Una condición para aceptar",
    "choice": {
      "question": "El hotel está lejos. Solo te sirve con transporte nocturno. ¿Qué dices?",
      "options": [
        {
          "id": "guided-0",
          "text": "Lo aceptaría siempre que hubiera un autobús nocturno.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Lo aceptaría aunque no hubiera transporte.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Lo acepto porque ya reservé el autobús.",
          "correct": false
        }
      ]
    }
  },
  "No llegó el paquete y nadie sabe por qué. Propón una explicación sin presentarla como un hecho.": {
    "answer": "Quizá se haya retrasado el reparto por la lluvia.",
    "title": "Una explicación posible",
    "choice": {
      "question": "¿Qué respuesta presenta la lluvia como una posible causa del retraso?",
      "options": [
        {
          "id": "guided-0",
          "text": "Tal vez se haya retrasado por la lluvia.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Sé que se retrasó por la lluvia.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "La lluvia retrasó el envío, sin duda.",
          "correct": false
        }
      ]
    }
  },
  "Es de noche y la luz de la biblioteca sigue encendida. Da dos explicaciones posibles.": {
    "answer": "Puede que quede alguien estudiando o que se hayan olvidado de apagarla.",
    "title": "Dos hipótesis",
    "choice": {
      "question": "Ves una luz encendida. ¿Qué frase deja abiertas dos explicaciones?",
      "options": [
        {
          "id": "guided-0",
          "text": "Tal vez quede alguien o quizá hayan olvidado apagarla.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Alguien sigue allí, seguro.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Ya confirmaron que nadie la apagó.",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Forma una hipótesis. Empieza con «Puede».",
      "steps": [
        "Puede",
        "que quede",
        "alguien",
        "estudiando."
      ]
    }
  },
  "Una compañera afirma que el tren se canceló. Solo has visto que lleva retraso. Respóndele con cautela.": {
    "answer": "Puede que lo hayan cancelado, pero el panel solo indica un retraso. Voy a preguntar.",
    "title": "Lo observado y lo supuesto",
    "choice": {
      "question": "El panel indica retraso. ¿Qué puedes afirmar con certeza?",
      "options": [
        {
          "id": "guided-0",
          "text": "El tren lleva retraso.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "El tren se ha cancelado.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "El tren ya ha salido.",
          "correct": false
        }
      ]
    }
  },
  "Sabes que está lloviendo. Explica por qué mantienes un plan al aire libre.": {
    "answer": "Aunque está lloviendo, mantendremos la visita porque hay zonas cubiertas.",
    "title": "Una dificultad real",
    "choice": {
      "question": "Ves la lluvia. ¿Qué frase reconoce ese hecho y mantiene el plan?",
      "options": [
        {
          "id": "guided-0",
          "text": "Aunque está lloviendo, iremos.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Si llueve mañana, decidiremos.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Como está lloviendo, cancelamos la visita.",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Reconoce primero la lluvia y después expresa el plan.",
      "steps": [
        "Aunque",
        "está lloviendo,",
        "mantendremos",
        "la visita."
      ]
    }
  },
  "La votación será mañana. Expresa que mantendrás tu postura incluso si pierdes.": {
    "answer": "Aunque pierda la votación, seguiré defendiendo la propuesta.",
    "title": "Una dificultad hipotética",
    "choice": {
      "question": "Todavía no se ha votado. ¿Qué frase trata la derrota como una posibilidad?",
      "options": [
        {
          "id": "guided-0",
          "text": "Aunque pierda, seguiré defendiendo mi propuesta.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Como ya perdí, retiraré mi propuesta.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Perdí, pero sigo aquí.",
          "correct": false
        }
      ]
    }
  },
  "Responde a alguien que quiere ampliar el horario del museo. Concede una ventaja y formula una objeción.": {
    "answer": "Es cierto que vendría más gente. Sin embargo, antes de ampliar el horario habría que contratar personal.",
    "title": "Una ventaja y una objeción",
    "choice": {
      "question": "¿Qué respuesta reconoce una ventaja antes de plantear una objeción?",
      "options": [
        {
          "id": "guided-0",
          "text": "Vendría más gente. Sin embargo, necesitaríamos más personal.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Vendría más gente. Además, crecerían los ingresos.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Haría falta personal. Por eso rechazo la idea.",
          "correct": false
        }
      ]
    }
  },
  "Ayer no viste el aviso y perdiste el tren. Explica qué habría cambiado.": {
    "answer": "Si hubiera visto el aviso, habría salido antes.",
    "title": "Un tren perdido",
    "choice": {
      "question": "Ayer perdiste el tren. ¿Qué frase imagina un pasado distinto?",
      "options": [
        {
          "id": "guided-0",
          "text": "Si hubiera visto el aviso, habría salido antes.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Si veo el aviso, saldré antes.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Vi el aviso y salí antes.",
          "correct": false
        }
      ]
    }
  },
  "Transforma «No reservamos y nos quedamos sin mesa» en una hipótesis contraria a los hechos.": {
    "answer": "Si hubiéramos reservado, habríamos conseguido una mesa.",
    "title": "Una reserva imaginada",
    "choice": {
      "question": "No reservasteis. ¿Qué frase imagina el resultado de haber reservado?",
      "options": [
        {
          "id": "guided-0",
          "text": "Habríamos conseguido una mesa.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Conseguiremos una mesa mañana.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Ya habíamos conseguido una mesa.",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Forma la hipótesis. Empieza con la condición.",
      "steps": [
        "Si hubiéramos",
        "reservado,",
        "habríamos conseguido",
        "una mesa."
      ]
    }
  },
  "Una compañera lamenta una entrega tardía. Formula una hipótesis sobre el pasado y ofrece una medida para la próxima vez.": {
    "answer": "Si hubiéramos repartido las tareas antes, habríamos entregado a tiempo. La próxima vez podemos fijar dos revisiones.",
    "title": "Aprender de una entrega tardía",
    "choice": {
      "question": "¿Qué opción combina una hipótesis pasada con una medida futura?",
      "options": [
        {
          "id": "guided-0",
          "text": "Si hubiéramos repartido el trabajo, habríamos llegado. La próxima vez fijaremos revisiones.",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Repartiremos el trabajo y fijaremos revisiones mañana.",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Lo repartimos ayer y lo entregamos a tiempo.",
          "correct": false
        }
      ]
    }
  },
  "Why give your email account a password you use nowhere else?": {
    "answer": "A leaked password from another service will not also open your email. Email often controls resets for other accounts.",
    "title": "A separate password for email",
    "choice": {
      "question": "A shopping account password leaks. What helps keep the same leak from opening your email?",
      "options": [
        {
          "id": "guided-0",
          "text": "Using a different password for email",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Using the same password with a different username",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Saving the shop’s sign-in page as a bookmark",
          "correct": false
        }
      ]
    }
  },
  "How can a password manager help when you add a new service?": {
    "answer": "Generate a unique password, save it under that service and protect the manager with a strong unlock method.",
    "title": "Using a password manager",
    "choice": {
      "question": "What should the manager generate for a newly added service?",
      "options": [
        {
          "id": "guided-0",
          "text": "A unique password for that service",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "A copy of your email password",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "The password you use to unlock the manager",
          "correct": false
        }
      ]
    }
  },
  "You receive a sign-in approval you did not initiate. What do you do?": {
    "answer": "Deny the request. Open the service independently, review recent activity and secure the account if needed.",
    "title": "An unexpected approval request",
    "choice": {
      "question": "Your phone asks you to approve a sign-in you didn’t start. What comes first?",
      "options": [
        {
          "id": "guided-0",
          "text": "Deny the request",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Approve it to see the details",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Wait for a second request and approve that one",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Put the response to an unexpected sign-in request in order.",
      "steps": [
        "Deny the unexpected request",
        "Open the service independently",
        "Review recent activity and secure the account if needed"
      ]
    }
  },
  "A text demands a small parcel fee today. How can you check it safely?": {
    "answer": "Leave the message link alone and check the order through the carrier’s known app or website.",
    "title": "A parcel-fee text",
    "choice": {
      "question": "Where should you check whether the carrier really needs a payment?",
      "options": [
        {
          "id": "guided-0",
          "text": "In the carrier’s app you open yourself",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "In the payment form linked in the text",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "In a reply to the number that sent the text",
          "correct": false
        }
      ]
    }
  },
  "A message contains your name and an old address. What does that prove about the sender?": {
    "answer": "It shows access to those details. It does not establish that the sender represents the organisation.",
    "title": "Personal details in a message",
    "choice": {
      "question": "A sender knows your old address. What can you conclude?",
      "options": [
        {
          "id": "guided-0",
          "text": "The sender has access to that detail",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "The sender works for the named organisation",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "The payment instructions have been verified",
          "correct": false
        }
      ]
    }
  },
  "A colleague forwards a questionable invoice. Describe a safe response before any payment.": {
    "answer": "Pause the payment, confirm the request using an established contact route and report the message using the workplace process.",
    "title": "An unexpected invoice",
    "choice": {
      "question": "Which contact route would independently confirm an unexpected invoice?",
      "options": [
        {
          "id": "guided-0",
          "text": "A number already on file for the supplier",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "The new number in the invoice footer",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "The reply-to address in the unexpected message",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Arrange the response to a questionable invoice.",
      "steps": [
        "Pause the payment",
        "Verify through an established contact",
        "Report through the workplace process"
      ]
    }
  },
  "What is the security purpose of installing a vendor update?": {
    "answer": "An update can fix known weaknesses in the installed software. Apply it through the device or vendor’s normal update channel.",
    "title": "Updates from the vendor",
    "choice": {
      "question": "Why install a security update?",
      "options": [
        {
          "id": "guided-0",
          "text": "It can fix a known weakness in installed software",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "It creates a backup of all personal files",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "It verifies the identity of future email senders",
          "correct": false
        }
      ]
    }
  },
  "A web page says your browser is outdated and offers an installer. How do you check?": {
    "answer": "Close the prompt and open the browser’s own update page or the operating system’s software updater.",
    "title": "Checking an update prompt",
    "choice": {
      "question": "A website offers a browser update. Where can you verify it?",
      "options": [
        {
          "id": "guided-0",
          "text": "The browser’s built-in update page",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "The installer offered by the website",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "The website’s list of recent updates",
          "correct": false
        }
      ]
    }
  },
  "A device has stopped receiving security updates. What should its owner plan for?": {
    "answer": "Check the vendor’s support status, then plan a supported upgrade or replacement and transfer important data safely.",
    "title": "When device support ends",
    "choice": {
      "question": "A phone still works but stops receiving security fixes. What should the owner check first?",
      "options": [
        {
          "id": "guided-0",
          "text": "The vendor’s support status for that model",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Whether its screen is in good condition",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "How many apps still open",
          "correct": false
        }
      ]
    },
    "extra": {
      "kind": "sequence",
      "question": "Plan for a device reaching the end of security support.",
      "steps": [
        "Confirm the support status",
        "Choose a supported upgrade or replacement",
        "Transfer important data safely"
      ]
    }
  },
  "You have photos on a phone and no other copy. What would make them recoverable after losing it?": {
    "answer": "Keep a separate backup you can access from another device and check that it contains the photos.",
    "title": "A backup you can reach",
    "choice": {
      "question": "Which copy can help you recover photos after losing the phone?",
      "options": [
        {
          "id": "guided-0",
          "text": "A separate backup accessible from another device",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "A second album on the same phone",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "A shortcut to the photos on the phone",
          "correct": false
        }
      ]
    }
  },
  "Why test a restore after a backup reports success?": {
    "answer": "Restore a sample file and open it. That checks that the copy is readable and the recovery steps actually work.",
    "title": "Testing a restore",
    "choice": {
      "question": "What verifies that a particular backed-up file is usable?",
      "options": [
        {
          "id": "guided-0",
          "text": "Restore a sample and open it",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Check that a backup notification appeared",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Count the files on the original device",
          "correct": false
        }
      ]
    }
  },
  "Put a simple backup check in order.": {
    "answer": "Choose an important file, make a separate backup, then restore and inspect a sample.",
    "title": "Checking a backup",
    "choice": {
      "question": "After making a separate backup, what checks recovery?",
      "options": [
        {
          "id": "guided-0",
          "text": "Restore and inspect a sample",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Rename the source folder",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Move the only original into the backup",
          "correct": false
        }
      ]
    }
  },
  "Trace the intended air path through a front-to-back, air-cooled server rack.": {
    "answer": "Cool supply air reaches the front inlet, passes through the equipment, and exits into the hot return path.",
    "title": "Air through a rack",
    "choice": {
      "question": "Where should supply air enter a front-to-back server rack?",
      "options": [
        {
          "id": "guided-0",
          "text": "The front inlet",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "The hot return path",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "The rear exhaust outlet",
          "correct": false
        }
      ]
    }
  },
  "Supply air returns to a cooling unit without passing through IT equipment. What is this called, and what was lost?": {
    "answer": "This is bypass air. Cooling and fan effort moved air that did not collect heat from the equipment.",
    "title": "Bypass air",
    "choice": {
      "question": "Cool air gets back to the cooling unit without collecting IT heat. What happened?",
      "options": [
        {
          "id": "guided-0",
          "text": "Bypass",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Recirculation",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Normal heat removal",
          "correct": false
        }
      ]
    }
  },
  "Warm exhaust finds its way back to a rack inlet. Name the problem and distinguish it from bypass.": {
    "answer": "This is recirculation. Exhaust re-enters the intake; in bypass, supply air misses the equipment.",
    "title": "Recirculated exhaust",
    "choice": {
      "question": "Warm air leaving a rack gets drawn back into its inlet. Which term fits?",
      "options": [
        {
          "id": "guided-0",
          "text": "Recirculation",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Bypass",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Unmixed supply",
          "correct": false
        }
      ]
    }
  },
  "A room average looks acceptable, yet one rack reports a high inlet temperature. Where would you investigate?": {
    "answer": "Check the inlet at that rack and look for a local path that mixes exhaust into its intake. A room average can hide that condition.",
    "title": "A hot inlet",
    "choice": {
      "question": "The room average is fine but one server inlet is hot. Where should you look first?",
      "options": [
        {
          "id": "guided-0",
          "text": "At that rack’s inlet and nearby exhaust paths",
          "correct": true
        },
        {
          "id": "guided-1",
          "text": "Only at the room average sensor",
          "correct": false
        },
        {
          "id": "guided-2",
          "text": "Only at the cooling unit’s rated capacity",
          "correct": false
        }
      ]
    }
  }
};
export function guidedCard(c){
 const card=cards[c.prompt]||pilotCards[c.prompt];
 return c.revision===1 && card?.answer===c.answer ? card : undefined;
}
