"use client"

import RegisterForm from '@/components/RegisterForm';
import Welcome from '@/components/Welcome'
import { useState } from 'react';

function Register() {
    const [step, setStep] = useState(1);
  return (
    <div>
        {step === 1 ? <Welcome nextStep={() => setStep(2)} /> : <RegisterForm previousStep={() => setStep(1)} />}
    </div>
  )
}

export default Register
