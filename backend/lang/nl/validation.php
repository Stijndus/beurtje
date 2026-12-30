<?php

return [
    'required' => 'Vul :attribute in.',
    'string' => ':Attribute is ongeldig.',
    'integer' => ':Attribute moet een heel getal zijn.',
    'boolean' => ':Attribute is ongeldig.',
    'email' => 'Vul een geldig e-mailadres in.',
    'unique' => 'Er bestaat al een account met dit e-mailadres.',
    'date_format' => 'Vul een geldige datum in.',
    'before_or_equal' => 'De datum mag niet in de toekomst liggen.',
    'min' => [
        'numeric' => ':Attribute moet minimaal :min zijn.',
        'string' => ':Attribute moet minimaal :min tekens hebben.',
    ],
    'max' => [
        'numeric' => ':Attribute mag maximaal :max zijn.',
        'string' => ':Attribute mag maximaal :max tekens hebben.',
    ],
    'attributes' => [
        'name' => 'naam',
        'email' => 'e-mailadres',
        'password' => 'wachtwoord',
        'license_plate' => 'kenteken',
        'year' => 'bouwjaar',
        'odometer' => 'kilometerstand',
        'service_interval_months' => 'interval in maanden',
        'service_interval_km' => 'interval in kilometers',
        'performed_on' => 'datum',
        'cost_cents' => 'kosten',
        'title' => 'omschrijving',
        'notes' => 'notities',
    ],
];
