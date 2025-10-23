use aiken/builtin.{equals_data}
use aiken/cbor
use aiken/collection/dict
use aiken/collection/list
use aiken/collection/pairs
use aiken/crypto.{blake2b_256}
use cardano/address.{Address, Credential, Inline, Script}
use cardano/assets.{
  PolicyId, Value, ada_asset_name, ada_policy_id, flatten, lovelace_of, policies,
  tokens,
}
use cardano/certificate.{Certificate}
use cardano/governance.{ProposalProcedure, Voter}
use cardano/transaction.{
  Datum, InlineDatum, Input, Output, OutputReference, Transaction, Withdraw,
  find_input,
}
use collab/constants.{allocation_denominator}
use collab/types.{
  CollabDatum, CollabRedeemer, Collaborator, CreateCollab, PayToAll,
  UpdateCollab,
}
use collab/utils.{
  is_update_collab_authorized, is_valid_collab_datum,
  is_valid_update_collab_spend,
}

validator collab(seed_outref: OutputReference) {
  mint(
    redeemer: CollabRedeemer,
    self_policy_id: PolicyId,
    Transaction { inputs, outputs, mint, .. }: Transaction,
  ) {
    when redeemer is {
      CreateCollab { collab_output_index } -> {
        expect Some(Output {
          address: output_address,
          datum: output_datum,
          value: output_value,
          ..
        }) = list.at(outputs, collab_output_index)
        expect
          output_address == Address {
            payment_credential: Script(self_policy_id),
            stake_credential: Some(Inline(Script(self_policy_id))),
          }

        expect Some(..) = find_input(inputs, seed_outref)
        let collab_token_name = cbor.serialise(seed_outref) |> blake2b_256()

        expect [
          (ada_policy_id, ada_asset_name, _),
          (self_policy_id, collab_token_name, 1),
        ] = flatten(output_value)

        expect
          [Pair(collab_token_name, 1)] == dict.to_pairs(
            tokens(mint, self_policy_id),
          )

        is_valid_collab_datum(output_datum)?
      }

      _ -> fail @"Incorrect redeemer action for mint"
    }
  }

  spend(
    datum: Option<CollabDatum>,
    redeemer: CollabRedeemer,
    outref: OutputReference,
    Transaction {
      inputs,
      outputs,
      withdrawals,
      extra_signatories,
      redeemers,
      ..
    }: Transaction,
  ) {
    when redeemer is {
      UpdateCollab { script_credential, collab_output_index } -> {
        expect Some(Output {
          datum: output_datum,
          value: output_value,
          address: output_address,
          ..
        }) = list.at(outputs, collab_output_index)

        expect
          is_valid_update_collab_spend(
            inputs,
            script_credential,
            outref,
            output_value,
            output_address,
          )

        expect Some(input_datum) = datum
        expect
          is_update_collab_authorized(
            input_datum.collaborators,
            extra_signatories,
          )

        is_valid_collab_datum(output_datum)
      }

      PayToAll { .. } -> {
        expect Some(Input {
          output: Output { address: Address { payment_credential, .. }, .. },
          ..
        }) = find_input(inputs, outref)

        expect Some(withdrawal_redeemer) =
          pairs.get_first(redeemers, Withdraw(payment_credential))
        equals_data(redeemer, withdrawal_redeemer)
      }
      _ -> fail @"Incorrect redeemer action for spend"
    }
  }

  withdraw(
    redeemer: CollabRedeemer,
    cred: Credential,
    Transaction { inputs, outputs, reference_inputs, .. }: Transaction,
  ) {
    when redeemer is {
      PayToAll { collab_nft_reference_index } -> {
        expect Script(own_script_hash) = cred
        expect Some(Input {
          output_reference: collab_nft_outref,
          output: Output { datum, value: reference_value, .. },
        }) = list.at(reference_inputs, collab_nft_reference_index)

        expect policies(reference_value) == [own_script_hash]

        expect InlineDatum(reference_datum) = datum
        expect CollabDatum { collaborators, allocation_finalized } =
          reference_datum
        expect allocation_finalized

        let total_lovelaces =
          list.foldr(
            inputs,
            0,
            fn(
              Input {
                output_reference,
                output: Output {
                  value,
                  address: Address { payment_credential, .. },
                  ..
                },
              },
              lovelaces,
            ) {
              if payment_credential == cred {
                expect output_reference != collab_nft_outref
                lovelaces + lovelace_of(value)
              } else {
                lovelaces
              }
            },
          )

        expect _ =
          list.foldl(
            collaborators,
            outputs,
            fn(
              Collaborator { address: collaborator_address, allocation, .. },
              outputs,
            ) {
              when outputs is {
                [] -> fail @"some collaborators were not paid"
                [Output { value, address, .. }, ..remaining_outputs] -> {
                  expect and {
                      lovelace_of(value) >= total_lovelaces * allocation / allocation_denominator,
                      address == collaborator_address,
                    }
                  remaining_outputs
                }
              }
            },
          )
      }
      _ -> fail @"Incorrect redeemer action for spend"
    }
  }

  else(_) {
    fail
  }
}
