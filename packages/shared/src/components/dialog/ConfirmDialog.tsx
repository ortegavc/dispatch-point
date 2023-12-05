import React, { Fragment,useState } from 'react';
import { Dialog, Transition } from '@headlessui/react'

interface ConfirmDialogProps {
    isOpen: boolean;
    paragraph: String;
    title: String;
    setResponse: (response: boolean) => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
    const { isOpen, paragraph, title, setResponse } = props;

    return (
        <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => setResponse(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    {title}
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      {paragraph}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-x-2 col-span-full">
                    <button className="rounded px-3 py-2 text-center font-medium bg-blue-50 hover:bg-blue-100" onClick={() => setResponse(false)}>Cancelar</button>
                    <button
                      type="button"
                      className="rounded px-3 py-2 text-center font-medium leading-5 bg-blue-500 text-white hover:bg-blue-600"
                      onClick={() => setResponse(true)}
                    >
                      Continuar
                    </button>                    
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>        
    )
}