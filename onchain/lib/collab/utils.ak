use aiken/collection/dict
use aiken/collection/list.{foldl2}
use aiken/crypto.{VerificationKeyHash}
use cardano/address.{Address, Credential, Script, VerificationKey}
use cardano/assets.{Value, policies, without_lovelace}
use cardano/transaction.{Input, Output, OutputReference}
use collab/constants.{allocation_denominator}
use collab/types.{CollabDatum, Collaborator}

pub fn is_valid_collab_datum(datum: Data) -> Bool {
  expect CollabDatum { collaborators, .. } = datum
  let
    total_allocation,
    _,
  <- foldl2(collaborators, 0, dict.empty, verify_collaborator)
  (total_allocation == allocation_denominator)?
}

fn verify_collaborator(
  Collaborator { address: Address { payment_credential, .. }, allocation, .. }: Collaborator,
  allocation_acc,
  collaborator_dict,
  return,
) {
  expect VerificationKey(collaborator_hash) = payment_credential
  expect allocation > 0

  let new_collaborator_dict =
    dict.insert_with(
      collaborator_dict,
      collaborator_hash,
      Void,
      fn(_, _, _) {
        fail @"Duplicate collaborator address found"
      },
    )
  return(allocation_acc + allocation, new_collaborator_dict)
}

pub fn is_valid_update_collab_spend(
  inputs: List<Input>,
  script_credential: Credential,
  own_outref: OutputReference,
  output_value: Value,
  output_address: Address,
) -> Bool {
  list.all(
    inputs,
    fn(
      Input {
        output_reference,
        output: Output {
          address: Address { payment_credential: input_payment_credential, .. } as input_address,
          value: input_value,
          ..
        },
      }: Input,
    ) {
      if own_outref == output_reference {
        expect Script(collab_policy_id) = script_credential
        and {
          input_payment_credential == script_credential,
          input_address == output_address,
          policies(input_value) == [collab_policy_id],
          without_lovelace(output_value) == without_lovelace(input_value),
        }
      } else {
        input_payment_credential != script_credential
      }
    },
  )
}

pub fn is_update_collab_authorized(
  collaborators: List<Collaborator>,
  extra_signatories: List<VerificationKeyHash>,
) -> Bool {
  list.all(
    collaborators,
    fn(Collaborator { address: Address { payment_credential, .. }, .. }) {
      expect VerificationKey(pub_key_hash) = payment_credential
      list.has(extra_signatories, pub_key_hash)
    },
  )
}
